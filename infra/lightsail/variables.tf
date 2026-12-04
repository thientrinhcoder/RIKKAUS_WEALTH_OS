variable "aws_region" {
  description = "Region for the instance. Singapore is the closest Lightsail region to the team and its reviewers."
  type        = string
  default     = "ap-southeast-1"
}

variable "availability_zone" {
  description = "Zone for the instance. Defaults to the region's first zone."
  type        = string
  default     = "ap-southeast-1a"
}

variable "environment" {
  description = "Environment this instance serves. Part of every resource name."
  type        = string
  default     = "development"

  validation {
    condition     = contains(["development", "testing"], var.environment)
    error_message = "Production is deliberately not provisioned from this stack."
  }
}

variable "bundle_id" {
  description = "Lightsail plan. medium_3_0 is 4 GB RAM, 2 vCPU (burstable), 80 GB SSD and 4 TB transfer for about 24 USD a month, public IPv4 included. Caddy, the API and PostgreSQL take about 2.4 GB at their compose.yaml limits, which leaves room for growth or a second small app. large_3_0 (8 GB, about 44 USD) is the next step up. Changing this replaces the instance; move by snapshot instead, see docs/backend-deployment.md."
  type        = string
  default     = "medium_3_0"
}

variable "blueprint_id" {
  description = "Operating system image. bootstrap.sh installs Docker from Ubuntu's own packages and assumes this release."
  type        = string
  default     = "ubuntu_24_04"
}

variable "deploy_ssh_public_key" {
  description = "Public half of the key GitHub Actions deploys with, one line in OpenSSH format (ssh-ed25519 AAAA...). The private half is the repository secret DEV_SSH_PRIVATE_KEY and never enters this stack."
  type        = string

  validation {
    condition     = can(regex("^ssh-ed25519 [A-Za-z0-9+/=]+( .*)?$", trimspace(var.deploy_ssh_public_key)))
    error_message = "Expected one ed25519 public key line, such as the contents of rikkaus-deploy.pub."
  }
}

variable "site_hostname" {
  description = "Public hostname of the environment. Caddy obtains its certificate for it, and it is the web origin, the API's allowed origin and the base of the Google redirect URI. Its DNS A record must point at the static IP before the first deploy; see docs/backend-deployment.md."
  type        = string
  default     = "beta.rikkaus.capital"

  validation {
    condition     = can(regex("^([a-z0-9]([a-z0-9-]*[a-z0-9])?\\.)+[a-z]{2,}$", var.site_hostname))
    error_message = "Expected a lower-case hostname such as beta.rikkaus.capital, without a scheme or path."
  }
}

variable "bootstrap_admin_emails" {
  description = "Comma-separated Google addresses promoted to Admin the first time each signs in with a verified email. Written into /opt/rikkaus/.env at first boot only, as RIKKAUS_BOOTSTRAP_ADMIN_EMAILS; on an existing instance edit that file instead, see docs/backend-deployment.md. Promotion only: removing an address never demotes. Empty means no bootstrap Admin."
  type        = string
  default     = ""

  validation {
    condition     = var.bootstrap_admin_emails == "" || can(regex("^[^@,\\s]+@[^@,\\s]+(\\s*,\\s*[^@,\\s]+@[^@,\\s]+)*$", var.bootstrap_admin_emails))
    error_message = "Expected empty, or email addresses separated by commas, such as admin@example.com,ops@example.com."
  }
}

variable "snapshot_time_utc" {
  description = "Daily automatic snapshot time, in UTC. 18:00 UTC is 01:00 in Vietnam, outside any test window."
  type        = string
  default     = "18:00"
}
