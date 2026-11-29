# Frontend deployment

How the Expo web build gets from a commit to a URL a reviewer can open, and what to do when it does
not.

Scope is the Development static web preview on AWS. Native builds are not deployed from here.

## What exists

| Piece | Where |
|---|---|
| Quality gate and preview deploy | [`.github/workflows/frontend.yml`](../.github/workflows/frontend.yml) |
| Bucket, Origin Access Control, router function | [`infra/aws/web.tf`](../infra/aws/web.tf) |
| Distribution behaviours (web and API) | [`infra/aws/cdn.tf`](../infra/aws/cdn.tf) |
| Clean-URL router | [`infra/aws/web-router.js`](../infra/aws/web-router.js) |
| Router check against the export | [`apps/mobile/scripts/check-web-routes.mjs`](../apps/mobile/scripts/check-web-routes.mjs) |
| Deploy role | `github_web_deploy` in [`infra/aws/iam.tf`](../infra/aws/iam.tf) |

## One hostname for the web preview and the API

The preview and the API share one CloudFront distribution. `/api/*` and `/actuator/*` go to the
load balancer; every other path is the web export in a private S3 bucket.

```
browser ──HTTPS──> CloudFront ─┬─ /api/*, /actuator/* ──HTTP──> ALB ──> Fargate task
          (*.cloudfront.net)   └─ everything else ──SigV4 (OAC)──> private S3 bucket
```

This is required, not tidy. `cloudfront.net` is on the Public Suffix List, so two distributions are
two different sites to a browser, and the web client's refresh token lives in the
`SameSite=Strict` cookie `rikkaus_refresh`, which a browser never sends cross-site. A preview on its
own distribution would sign in once and then fail every renewal. On one hostname every API call is
same-origin and the session works as designed.

The API still checks `Origin` on web session calls, and a browser sends `Origin` on every `POST`,
same-origin included. OpenTofu therefore always puts the distribution's own origin into the task's
`API_ALLOWED_ORIGINS`; `api_allowed_origins` only adds extra origins on top.

Behind CloudFront the API sees the load balancer's host over plain HTTP, not the viewer's, so Spring
treats every same-origin request that carries `Origin` as cross-origin and applies its CORS
mapping. That works because the mapping allows every method the API uses today. A new method on a
route, such as a `DELETE` under `/api/v1/auth/**`, must also be allowed in
[`CorsConfiguration.java`](../services/api/src/main/java/com/rikkaus/wealth/shared/api/CorsConfiguration.java),
or the preview answers 403 for it.

The API serves nothing outside `/api/*` and `/actuator/*` in this environment — springdoc's
`/v3/api-docs` and `/swagger-ui` are disabled outside local development — so no API route moved
when the preview arrived. `API_BASE_URL` is unchanged.

## Routing

S3 knows files, not routes. `expo export --platform web` writes one HTML file per route, and the
CloudFront Function in [`web-router.js`](../infra/aws/web-router.js) maps each URL to its file on
the way in:

| URL | File served |
|---|---|
| `/` | `index.html` |
| `/sign-in`, `/sign-in/` | `sign-in.html` |
| `/holdings/0f2c8d14-…` | `holdings/[assetId].html` |
| `/_expo/static/js/web/entry-….js` | unchanged |

A route with a dynamic segment needs an entry in `DYNAMIC_ROUTES`. Both jobs of the Frontend
workflow run `npm run web:routes:check` after the export, which replays every exported route
through the function and fails the build if any resolves to the wrong file. Changing
`web-router.js` takes effect only after `tofu apply`, because OpenTofu publishes the function.

A URL that matches no route reaches S3 as a missing key and answers S3's `403 AccessDenied` XML;
see Known limitations.

## The pipeline

1. **verify** — runs for every pull request and every push to `main`. Secret scan, `npm ci`,
   Prettier, ESLint, `tsc`, the API client check, Jest, the web export, the router check, and the
   Playwright smoke test of the export at 360px and 1440px. It holds no credential.
2. **deploy** — runs only on `main`, only after `verify` passed, and only once the variables below
   exist. It rebuilds the export with the Development values, checks the routes again, uploads to
   S3, invalidates the distribution, waits for the invalidation, and then requests `/`, `/sign-in`,
   `/auth/callback` and a `/holdings/<id>` deep link on the public URL, plus the bundle the new
   `index.html` names. A deployment that does not serve is a red build.

The export is rebuilt rather than reused because Expo inlines `EXPO_PUBLIC_*` values at build time,
and the gate's build deliberately points at an address where nothing listens so its smoke test can
answer the auth calls itself. Same commit and lockfile; only those values differ.

Upload order keeps a page from ever naming a bundle that is not there yet: content-hashed files
under `_expo/static/` and `assets/` first, cached for a year as immutable; HTML and other unhashed
files second, revalidated on every request; files from older builds deleted last. The bucket is
versioned and keeps superseded copies for fourteen days.

A pull request cannot deploy for two independent reasons. The `deploy` job's `if` excludes it, and
the `github_web_deploy` role trusts only an OIDC subject of the form
`repo:<owner>/<name>:ref:refs/heads/<branch>` for the branches in `github_deploy_branches` (`main`).
The job declares no `environment:` on purpose, because that would change its subject to the
environment form, which carries no branch and which this role does not trust. The role can list,
write and delete objects in the preview bucket and invalidate the distribution, and nothing
else: it cannot push an image or touch the API service.

## First-time setup

Prerequisites are those of [backend-deployment.md](backend-deployment.md#first-time-setup). The
preview lives in the same OpenTofu stack, so a stack applied before the preview existed needs one
more apply; a fresh stack gets everything in its first.

### 1. Apply

```bash
cd infra/aws
tofu plan -var-file=development.tfvars
tofu apply -var-file=development.tfvars
```

On an existing stack the plan adds the bucket and its settings, the Origin Access Control, the
router function and the web deploy role, updates the distribution in place (its hostname does not
change), and registers a new base task definition carrying the extended `API_ALLOWED_ORIGINS`. The
distribution update takes about ten minutes. Run the Backend workflow afterwards so the running
task picks up the new allowlist:

```bash
gh workflow run Backend --ref main
```

### 2. Hand the outputs to GitHub

```bash
cd infra/aws
gh variable set WEB_BUCKET          --body "$(tofu output -raw web_bucket)"
gh variable set WEB_DISTRIBUTION_ID --body "$(tofu output -raw web_distribution_id)"
gh secret   set AWS_WEB_DEPLOY_ROLE_ARN --body "$(tofu output -raw github_web_deploy_role_arn)"
```

`AWS_REGION` and `API_BASE_URL` are shared with the Backend workflow and are already set by its
setup. Until all four variables exist, `deploy` skips itself and only the gate runs. The secret
cannot be tested in a job-level condition, so once the variables exist a missing
`AWS_WEB_DEPLOY_ROLE_ARN` fails the job's first check with a message naming it; set the secret
together with the variables.

Google sign-in on the preview needs the web OAuth client id and its redirect URI. Both are optional
until a reviewer needs to sign in:

```bash
gh variable set GOOGLE_WEB_CLIENT_ID --body "<the Google web client id>"
tofu output -raw google_web_redirect_uri
```

Register that redirect URI on the Google web client exactly as printed, add it to
`google_oauth_redirect_uris` in `development.tfvars`, and apply again.

### 3. Deploy and verify

```bash
gh workflow run Frontend --ref main
gh run watch
```

The run ends by printing the preview URL, which is `tofu output -raw web_url`. Open it at 360px and
1440px; the shell renders with its Vietnamese navigation, and a reload on any page, a deep link
included, serves that page.

## When something is wrong

- **`deploy` is skipped.** One of `AWS_REGION`, `API_BASE_URL`, `WEB_BUCKET` or
  `WEB_DISTRIBUTION_ID` is not set, or the run is not on `main`.
- **`Not authorized to perform sts:AssumeRoleWithWebIdentity`.** The run is not on a branch in
  `github_deploy_branches`, `AWS_WEB_DEPLOY_ROLE_ARN` holds the API's role instead of the web role,
  or someone added `environment:` to the job.
- **The route check fails.** A new dynamic route has no entry in `DYNAMIC_ROUTES`. Add it, apply,
  and push.
- **A page loads but sign-in renewal answers 403.** The running task predates the allowlist
  change. Run the Backend workflow so the task picks up the new base task definition.
- **A deep link answers `AccessDenied` XML.** Either the URL matches no route, or `web-router.js`
  was changed without an apply.

## Known limitations

- **Unknown URLs show S3's error, not the app's not-found page.** A distribution-wide custom error
  response would also rewrite the API's own `403` and `404` problem responses into HTML, so none is
  configured. Navigation inside the app renders its own not-found screen; only a typed or stale URL
  reaches the S3 error.
- **The hostname is opaque**, for the reasons given in
  [backend-deployment.md](backend-deployment.md#known-limitations). Adopting a domain changes the
  preview URL, `API_BASE_URL` and the Google redirect URI together.
- **The deploy smoke check is HTTP, not a browser.** It proves the pages, the deep link and the
  bundle are served. The browser smoke test runs against the export in `verify`; running it
  against the live preview would need a signed-in test account on the Development API.
- **An open tab can lose lazily loaded chunks after a deploy.** The last upload pass deletes files
  from older builds, and CloudFront reads only current object versions. The export has a single
  entry bundle today, so nothing is lazily loaded; this matters only if async routes or code
  splitting are turned on, at which point older chunks should be kept for a while.
- **The first load logs React hydration error #418.** It predates the preview, the shell recovers,
  and the smoke test tolerates only that error. It is tracked separately.
- **Testing is not deployable**, for the shared-resource reasons in
  [backend-deployment.md](backend-deployment.md).
