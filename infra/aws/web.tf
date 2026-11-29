# Static web preview: the Expo web export, served from a private S3 bucket through the same
# CloudFront distribution as the API.
#
# Same distribution, not a second one, because a second one would break web sign-in. Each
# distribution gets its own `dxxxx.cloudfront.net` hostname, and `cloudfront.net` is on the Public
# Suffix List, so two of them are two different sites to a browser. The web client's refresh token
# lives in the `SameSite=Strict` cookie `rikkaus_refresh`, which a browser never sends cross-site: a
# preview on one hostname calling an API on another would sign in once and then fail every renewal.
# Serving both from one hostname makes every API call same-origin, so the cookie works as designed
# and nothing about the API's session or CORS policy has to be loosened. cdn.tf routes `/api/*` and
# `/actuator/*` to the load balancer and everything else here.
#
# The bucket is never public. CloudFront reads it through Origin Access Control, signing each
# request with SigV4, and the bucket policy admits that one distribution and nothing else.

locals {
  web_origin_id = "${local.name}-web"
  # The preview's own origin. It is also the API's origin, which is the point of sharing a
  # distribution, and service.tf adds it to the API's allowlist.
  web_origin = "https://${aws_cloudfront_distribution.api.domain_name}"

  # The API refuses a web-mode session request whose Origin is not allowlisted, and a browser sends
  # Origin on every POST, same-origin included. So the preview's own origin must always be on the
  # list or `/api/v1/auth/refresh` would answer 403 to the page it was built for. Any extra origins
  # from `api_allowed_origins` follow it.
  api_allowed_origins = join(",", distinct(compact(concat(
    [local.web_origin],
    [for origin in split(",", var.api_allowed_origins) : trimsuffix(trimspace(origin), "/")],
  ))))
}

# Bucket names are global across every AWS account, so the account id makes this one ours.
resource "aws_s3_bucket" "web" {
  bucket = "${local.name}-web-${data.aws_caller_identity.current.account_id}"

  # The contents are a build output, reproducible from any commit by re-running the workflow, so
  # destroying the environment should not stall on a non-empty bucket.
  force_destroy = true
}

resource "aws_s3_bucket_public_access_block" "web" {
  bucket                  = aws_s3_bucket.web.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ACLs off: access is decided by the bucket policy alone, and every object belongs to the account.
resource "aws_s3_bucket_ownership_controls" "web" {
  bucket = aws_s3_bucket.web.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "web" {
  bucket = aws_s3_bucket.web.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Versioned so a bad deploy can be rolled back object by object, and so a deploy's `--delete` never
# destroys the only copy of a file. Old versions expire on their own; nothing here needs keeping.
resource "aws_s3_bucket_versioning" "web" {
  bucket = aws_s3_bucket.web.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "web" {
  bucket = aws_s3_bucket.web.id

  rule {
    id     = "expire-superseded-builds"
    status = "Enabled"
    filter {}

    noncurrent_version_expiration {
      noncurrent_days = 14
    }

    expiration {
      expired_object_delete_marker = true
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 1
    }
  }

  depends_on = [aws_s3_bucket_versioning.web]
}

resource "aws_cloudfront_origin_access_control" "web" {
  name                              = "${local.name}-web"
  description                       = "CloudFront reads the web preview bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_iam_policy_document" "web_bucket" {
  # Read-only, and only for requests CloudFront signs on behalf of this one distribution. Without
  # s3:ListBucket a missing key answers 403 rather than 404, which also means the bucket's contents
  # cannot be enumerated through the distribution.
  statement {
    sid       = "ReadThroughThisDistribution"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.web.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.api.arn]
    }
  }

  # Belt and braces: the distribution only speaks HTTPS to S3, and nothing else should either.
  statement {
    sid       = "DenyInsecureTransport"
    effect    = "Deny"
    actions   = ["s3:*"]
    resources = [aws_s3_bucket.web.arn, "${aws_s3_bucket.web.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "web" {
  bucket = aws_s3_bucket.web.id
  policy = data.aws_iam_policy_document.web_bucket.json

  # The public access block must exist first, or a policy naming a service principal can race it.
  depends_on = [aws_s3_bucket_public_access_block.web]
}

# Clean URLs to exported files. The logic and the reason for it are in web-router.js.
resource "aws_cloudfront_function" "web_router" {
  name    = "${local.name}-web-router"
  runtime = "cloudfront-js-2.0"
  comment = "Maps clean web preview URLs to the files expo export wrote"
  publish = true
  code    = file("${path.module}/web-router.js")
}

# Caching is driven by the Cache-Control header the deploy job writes on each object: hashed
# bundles are immutable, HTML is revalidated every time. This policy honours those headers and adds
# compression; it does not forward cookies or query strings, which the static files never vary on.
data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

# HSTS, nosniff, X-Frame-Options SAMEORIGIN and a strict referrer policy on every page. No CSP:
# the managed policy sets none.
data "aws_cloudfront_response_headers_policy" "security_headers" {
  name = "Managed-SecurityHeadersPolicy"
}
