# Frontend deployment

How the Expo web build gets from a commit to a URL a reviewer can open, and what to do when it does
not.

Scope is the Development web build. It is served by Caddy on the same Lightsail VPS and hostname as
the API, described in [backend-deployment.md](backend-deployment.md). Native builds are not deployed
from here.

## What exists

| Piece | Where |
|---|---|
| Quality gate and deploy | [`.github/workflows/frontend.yml`](../.github/workflows/frontend.yml) |
| Web server, clean URLs, caching | [`infra/lightsail/Caddyfile`](../infra/lightsail/Caddyfile) |
| Route check against the real Caddy | [`apps/mobile/scripts/check-web-routes.mjs`](../apps/mobile/scripts/check-web-routes.mjs) |
| Switch to an uploaded build | `web` in [`infra/lightsail/deploy-remote.sh`](../infra/lightsail/deploy-remote.sh) |
| SSH and configuration sync, shared with the Backend workflow | [`.github/actions/dev-vps-connect/action.yml`](../.github/actions/dev-vps-connect/action.yml) |

## One hostname for the web build and the API

The web client's refresh token lives in the `SameSite=Strict` cookie `rikkaus_refresh`, which a
browser never sends cross-site. A web build on a different hostname from the API would sign in once
and then fail every renewal. Caddy therefore serves both from `https://beta.rikkaus.capital`:
- `/api/*` and `/actuator/*` go to the API container;
- every other path comes from the web build.

compose.yaml puts that same origin into the API's `API_ALLOWED_ORIGINS`, because a browser sends
`Origin` on every `POST`, same-origin included, and the API checks it on session calls.

## Routing

Caddy knows files, not routes. `expo export --platform web` writes one HTML file per route, and the
Caddyfile maps each URL to its file:

| URL | File served |
|---|---|
| `/` | `index.html` |
| `/sign-in`, `/sign-in/` | `sign-in.html` |
| `/holdings/0f2c8d14-…` | `holdings/[assetId].html` (an explicit rewrite) |
| `/holdings/0f2c8d14-…/valuations/new` | `holdings/[assetId]/valuations/new.html` (a rewrite for the asset id; `new` is a file) |
| `/settings` | `settings/index.html` |
| `/_expo/static/js/web/entry-….js` | unchanged, cached for a year as immutable |
| anything else | `+not-found.html` with status 404 |

**Dynamic routes need a rewrite.** A route with a dynamic segment needs its own `rewrite` line in the
Caddyfile. Two rules keep the rewrites from catching the wrong page:
- **A file that exists always wins.** A request resolves to its own `.html` or `index.html` first, so
  `/holdings/liabilities` and `/holdings/<id>/valuations/new` are never read as an id, and
  `/settings` is served without a redirect.
- **The most specific rewrite comes first.** `/holdings/liabilities/<id>/edit` is listed before
  `/holdings/<id>/edit`.

Both jobs of the Frontend workflow run `npm run web:routes:check` after the export. The check starts
the Caddy image named in compose.yaml with the real Caddyfile in front of the export, then requests:
- every exported route and its trailing-slash form;
- a bundle;
- an unknown URL;
- the two API prefixes.

Any wrong answer fails the build. It needs Docker, which GitHub-hosted runners have.

A Caddyfile change ships with the next deploy of either workflow: both copy it to the VPS and
reload Caddy.

## The pipeline

1. **verify**: runs for every pull request and every push to `main`, and holds no credential.
   - Secret scan and `npm ci`.
   - Prettier, ESLint, `tsc`, the API client check and Jest.
   - The web export, the route check, and the Playwright smoke test of the export at 360px and
     1440px.
2. **deploy**: runs only on `main`, only after `verify` passed, and only once `DEV_HOST` and
   `DEV_SSH_KNOWN_HOSTS` exist. It rebuilds the export with `EXPO_PUBLIC_API_BASE_URL` set to the
   page's own origin and checks the routes again. Then it:
   - uploads the build to `web/releases/<commit SHA>/` on the VPS;
   - switches the `web/current` symlink to it in one atomic rename;
   - requests `/`, `/sign-in`, `/auth/callback` and a `/holdings/<id>` deep link, plus the bundle
     the new `index.html` names.

   A deployment that does not serve is a red build.

The export is rebuilt rather than reused because Expo inlines `EXPO_PUBLIC_*` values at build time.
The gate's build deliberately points at an address where nothing listens, so its smoke test can
answer the auth calls itself. The commit and lockfile are the same; only those values differ.

The last five builds stay on the VPS. A tab opened before a deploy can still load the chunks its
page names, and a rollback is a symlink away; see *Routine operations* in
[backend-deployment.md](backend-deployment.md#routine-operations).

## First-time setup

The VPS, its variables and its secret are set up once for both pipelines; follow
[backend-deployment.md](backend-deployment.md#first-time-setup). Then:

```bash
gh workflow run Frontend --ref main
gh run watch
```

The run ends by printing the URL. Open it at 360px and 1440px: the shell renders with its
Vietnamese navigation, and a reload on any page, a deep link included, serves that page.

Google sign-in needs the web OAuth client id in two places. Both are optional until a reviewer
needs to sign in:
- the repository variable, which the build inlines;
- the API's `.env` on the VPS, which verifies it.

```bash
gh variable set GOOGLE_WEB_CLIENT_ID --body "<the Google web client id>"
cd infra/lightsail && tofu output -raw google_web_redirect_uri
```

Register that redirect URI on the Google web client exactly as printed. compose.yaml already allows
it on the API. Set `GOOGLE_OAUTH_CLIENT_ID` in `/opt/rikkaus/.env` as described under *Changing
runtime configuration* in the backend document, then run the Frontend workflow again.

## When something is wrong

- **`deploy` is skipped.** `DEV_HOST` or `DEV_SSH_KNOWN_HOSTS` is not set, or the run is not on
  `main`.
- **The route check fails.** A new dynamic route has no rewrite in the Caddyfile. Add it and push.
- **The route check cannot start Caddy.** Docker is not available where it ran. Locally, run it
  from a path Docker Desktop can share.
- **A page loads but sign-in renewal answers 403.** The API's allowed origin does not match the
  page. Both come from `DEV_HOST`, so the API was last deployed with a different value; run the
  Backend workflow.
- **A deep link answers the not-found page.** The URL matches no exported route, or the Caddyfile
  on the VPS predates the rewrite. Any deploy copies the current one.

## Known limitations

- **Moving to another hostname** changes the URL, the API's allowed origin and the Google redirect
  URI together, all of them through `DEV_HOST`; see
  [backend-deployment.md](backend-deployment.md#known-limitations).
- **The deploy smoke check is HTTP, not a browser.** It proves the pages, the deep link and the
  bundle are served. The browser smoke test runs against the export in `verify`; running it
  against the live site would need a signed-in test account on the Development API.
- **The first load logs React hydration error #418.** It predates this deployment, the shell
  recovers, and the smoke test tolerates only that error. It is tracked separately.
