# API contract conventions

What you need to build against the Rikkaus Wealth OS backend. Everything here is implemented and
verified, not planned. Where something is deliberately absent, this document says so rather than
leaving you to discover it.

## Base path and versioning

Every resource lives under `/api/v1`, defined once as `ApiPaths.V1` in
[`ApiPaths.java`](../services/api/src/main/java/com/rikkaus/wealth/shared/api/ApiPaths.java). No other
file contains the literal. A new major version gets a new static prefix.

Spring Framework 7's native `spring.mvc.apiversion` header and path-segment versioning is deliberately
unused. springdoc [issue #3163](https://github.com/springdoc/springdoc-openapi/issues/3163) reports
that enabling it makes both `/v3/api-docs` and `/swagger-ui.html` return HTTP 400 on Boot 4.x. A static
path prefix is unaffected and must stay that way.

## The contract

| | |
|---|---|
| Location | [`services/api/openapi/openapi.json`](../services/api/openapi/openapi.json) |
| How it is produced | Generated from the running application by `OpenApiContractIT` during `verify` |
| How it is enforced | The same test fails the build when the generated and committed documents differ |
| Regenerate | `./services/api/mvnw -f services/api/pom.xml verify -Dopenapi.update=true` |

`-Dopenapi.update=true` is a deliberate local action. **It must never appear in a CI command**, because
it turns the drift check into a silent rewrite and the contract would then change without anyone
reading the diff. For the same reason `-DskipITs` is forbidden in CI: it disables the drift gate
entirely along with every other integration test.

Regenerating is not the end of the job. Any contract change must ship with updated examples and a note
on the affected sibling task before merge.

**Nullability is published.** A response member the server can send as JSON `null` is annotated
`@jakarta.annotation.Nullable` on its record component, and the contract says so: a scalar becomes
`type: [<type>, "null"]` and an object member `anyOf: [{$ref}, {type: "null"}]` (OpenAPI 3.1 has no
`nullable` keyword; `NullableMemberCustomizer` writes the `anyOf` form, which swagger-core drops for a
reference, and adds `null` to the `enum` of a nullable enumerated member so a JSON Schema validator
accepts it). A member without the annotation is never `null` when present. The generated client type of a
nullable member is therefore `T | null`, and each hand-written Zod schema should say `.nullable()` on
exactly those members. Request records are not annotated: an optional request member is simply omitted.

Live, the document is served at `/v3/api-docs` and browsable at `/swagger-ui/index.html`, **but only
under the `local` Spring profile**. Both return 404 otherwise. That gate is on the document endpoint,
not just the UI, because the contract describes every route and the whole error taxonomy on a service
that has no authentication yet.

## Errors

Every error under `/api/v1/**` is `application/problem+json` conforming to
[RFC 9457](https://www.rfc-editor.org/rfc/rfc9457), including framework-raised 400, 404, 405, 406 and
415. There is no status that returns Boot's default error shape.

The taxonomy is [`ProblemType`](../services/api/src/main/java/com/rikkaus/wealth/shared/error/ProblemType.java).
The `type` is a URN rather than a URL because this project owns no domain and an `https://` type would
name a host that resolves to nothing; RFC 9457 does not require the type to dereference.

| Code | `type` | Title | Status |
|---|---|---|---|
| `validation-failed` | `urn:rikkaus:problem:validation-failed` | Request validation failed | 400 |
| `malformed-request` | `urn:rikkaus:problem:malformed-request` | Malformed request | 400 |
| `not-found` | `urn:rikkaus:problem:not-found` | Resource not found | 404 |
| `method-not-allowed` | `urn:rikkaus:problem:method-not-allowed` | Method not allowed | 405 |
| `not-acceptable` | `urn:rikkaus:problem:not-acceptable` | Not acceptable | 406 |
| `unsupported-media-type` | `urn:rikkaus:problem:unsupported-media-type` | Unsupported media type | 415 |
| `linked-records` | `urn:rikkaus:problem:linked-records` | Linked records would change | 409 |
| `unauthorized` | `urn:rikkaus:problem:unauthorized` | Authentication required | 401 |
| `forbidden` | `urn:rikkaus:problem:forbidden` | Access denied | 403 |
| `internal-error` | `urn:rikkaus:problem:internal-error` | Unexpected server error | 500 |

`unauthorized` is now reachable: it is what a missing, expired, revoked or malformed credential returns —
see *Authentication* below. `forbidden` is declared and remains unreachable in practice, because MVP 0 has a
single role and an ownership failure deliberately returns `not-found` rather than `forbidden`. Keep handling
it: it is wired up, so a framework-level denial renders as a conforming problem document rather than as
Boot's default body.

A real response body, copied from live output rather than invented:

```json
{
  "detail": "Resource not found.",
  "instance": "/api/v1/does-not-exist",
  "status": 404,
  "title": "Resource not found",
  "type": "urn:rikkaus:problem:not-found",
  "correlationId": "trace-me-0001"
}
```

Two extension members beyond the RFC's standard ones:

- **`correlationId`** — a string, present on every problem body. Same value as the
  `X-Correlation-Id` response header and the server's log lines for that request.
- **`errors`** — an array, present on validation failures only. Each entry is
  `{"field": "...", "message": "..."}`, one per rejected field. Assert against this rather than
  against the status code alone.
- **`impact`** — an object, present on `linked-records` only: the deletion impact described in
  *Deletion impact and linked-record confirmation* below.

`detail` is always safe to show a user. It never carries a stack trace, an internal class name, a SQL
fragment or a credential, and for the statuses where Spring's own text would echo your input it is
replaced with the taxonomy's fixed text. `errors[].message` is English whatever `Accept-Language`
says and never repeats the value sent; the shared rules and the exact sentences are in
[Validation hardening](#validation-hardening--implemented). `instance` is the request URI, so it does contain the path you
sent — that is the RFC's definition, not a leak.

## Correlation

Send `X-Correlation-Id` if you want to choose the value. It is echoed when it matches
`^[A-Za-z0-9-]{8,64}$`, and otherwise replaced with a generated UUID. **A rejected value never fails
your request** — you get a working response with a generated identifier instead.

The header is returned on every response, including errors, and it is listed in
`Access-Control-Expose-Headers` on `/api/v1/**` so browser JavaScript can read it. On
`/actuator/health` the header is set but deliberately not exposed to script, because that mapping
allows no custom or exposed headers.

The same identifier is the `correlationId` field of every log line written while the request is
served, and of the one `request completed` line written when it ends — quote it from an error body and
an operator can find the request in the log. What else a log line holds, and what it never holds, is in
[`backend-deployment.md`](backend-deployment.md#log-format-and-what-is-never-logged).

## CORS

`API_ALLOWED_ORIGINS` is a comma-separated allowlist covering `/api/v1/**` and `/actuator/health`.
**Empty permits nothing**: no CORS mapping is registered at all rather than a guessed origin being
allowed, and that is the default in every environment. The `local` profile sets
`http://localhost:8081`, which is the origin Expo web actually serves on.

Credentials are allowed on `/api/v1/auth/**` only, for the exact allowlisted origins, because that is
where the web client's refresh cookie travels. Every other route keeps credentials off. Allowed request
headers are `Content-Type`, `Authorization` and `X-Correlation-Id`, plus `X-Rikkaus-Client` on the auth
routes. The reasoning is in [CORS, cookies and CSRF](#cors-cookies-and-csrf).

## Consuming the contract from `apps/mobile`

The app calls the API only through [`apps/mobile/src/api`](../apps/mobile/src/api/index.ts):

- **Types are generated, schemas are written.** `npm run api:generate` uses `openapi-typescript` to
  turn this contract into `src/api/generated/openapi.ts`, and copies every response example into
  `src/api/generated/contract-examples.ts`. Both files are committed. `npm run api:check` fails when
  they differ from the contract, so run `api:generate` in the same change as any contract update.
  Generation stays types-only: each response is validated at runtime by a hand-written Zod schema,
  and the client requires that schema's output to be assignable to the generated type. A schema
  that drifts from the contract therefore fails `npm run typecheck`.
- **Errors switch on `type`.** `classifyApiError` maps each URN to Vietnamese copy, a retry decision
  and `requiresSignIn`. `detail` and `errors[].message` are never displayed. A URN the client does
  not know degrades by status instead of failing.
- **Correlation.** Each request sends a generated `X-Correlation-Id`. The value the server returns
  is shown in error states as `Mã tham chiếu: …`.
- **Auth seam.** `createApiClient({ auth: { getAccessToken, onUnauthorized } })` attaches the token
  and retries once after a 401 when `onUnauthorized` returns `'retry'`. The client stores no token.
- **Identity layer.** [`src/features/identity`](../apps/mobile/src/features/identity/index.ts) owns the
  session and plugs into that seam. The access token lives in memory only. The web build sends
  `X-Rikkaus-Client: web` with `credentials: 'include'` on the auth routes and stores nothing in
  localStorage, sessionStorage or IndexedDB; a reload restores the session with `POST /auth/refresh`
  and the cookie. Native builds keep the refresh token in `expo-secure-store`. Concurrent 401s share one
  in-flight renewal, and on web the Web Locks API serialises renewals across tabs so two tabs never
  present the same single-use cookie. A refused renewal on start shows the expired-session screen; one
  refused while the app is in use shows the revoked screen. Both replace protected content. Google
  sign-in uses `expo-auth-session` (authorization code + PKCE) with the redirect
  `<web origin>/auth/callback`. Development sign-in appears only in a dev bundle with
  `EXPO_PUBLIC_DEV_SIGN_IN=local`; see [`.env.example`](../apps/mobile/.env.example).
- **Operational routes.** `/actuator/health` is outside the contract. It is called through
  `getOperational`, which sends no token and no custom header, because that endpoint's CORS mapping
  rejects both.

## Testing conventions

| Naming | Runner | Needs Docker | What belongs there |
|---|---|---|---|
| `*Test` | Surefire, `mvnw test` | No | Unit tests and `@WebMvcTest` slice tests |
| `*IT` | Failsafe, `mvnw verify` | Yes | Anything needing the real application or database |

An integration test extends
[`AbstractPostgresIntegrationTest`](../services/api/src/test/java/com/rikkaus/wealth/support/AbstractPostgresIntegrationTest.java)
and writes no container boilerplate. The container image tag is pinned to the tag in
`docker-compose.yml`, one container is started for the whole run, and the test profile points at an
unresolvable datasource host so a wiring regression fails loudly instead of running against a
developer's real database.

`verify` therefore fails closed without a Docker daemon. That is intentional. CI must provide Docker
rather than reach for `-DskipITs`.

## Authentication

Identity is **Google Account OIDC only**. There is no password, no sign-up endpoint and no app-managed
credential. That is the accepted product direction (the Product Owner decision recorded in the design for
issue #40), not an unfinished piece.

### The four routes

| Route | Token needed | Body | Success |
|---|---|---|---|
| `POST /api/v1/auth/google` | none | `authorizationCode`, `codeVerifier`, `redirectUri` | 200, a session |
| `POST /api/v1/auth/refresh` | none | `refreshToken` (native) — or none plus the cookie (web) | 200, a new session |
| `POST /api/v1/auth/logout` | none | `refreshToken` (native) — or none plus the cookie (web) | 204, cookie cleared |
| `GET /api/v1/auth/session` | **bearer** | — | 200, the signed-in user |

A fifth route, `POST /api/v1/auth/dev-sign-in`, exists **only under the `local` Spring profile** and is not
part of the published contract; see [Local development sign-in](#local-development-sign-in).

The client performs the Google handoff and sends the **authorization code**, not an identity token. The
backend redeems it with PKCE, so the Google client secret never reaches the browser and no Google token is
ever held by the client. `redirectUri` must appear in the server's exact-match allowlist or the request is
a 400 with an `errors` entry for `redirectUri`; an unregistered value is never forwarded to Google.

Refresh and logout are deliberately **unauthenticated**. Their credential is the refresh token — in the body
for a native client, in the `rikkaus_refresh` cookie for the web client. Requiring a live access token would
make an expired session impossible to recover from.

A session response for a native client:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresInSeconds": 900,
  "refreshToken": "1mQ7rVx0Yb3TkPzFhLdW8sNcJgA6eRuq2ZoXiB4ySvE",
  "user": { "id": "0f2c8d14-...", "email": "an.nguyen@example.com", "displayName": "An Nguyễn" }
}
```

For the web client the same response omits `refreshToken`; see [Web session cookie](#web-session-cookie).
Send the access token as `Authorization: Bearer <accessToken>`. The published contract declares this as the
`bearerAuth` security scheme, applied per route rather than globally, so sign-in and renewal are not
described as needing a token they exist to provide.

### Session lifetimes and rotation

- The access token is a signed JWT valid for **15 minutes**. It carries the user id and session id and
  nothing else — no email, no name.
- The refresh token is valid for **30 days** and is **single-use**. Every renewal returns a new one and
  retires the presented one.
- **Presenting an already-retired refresh token revokes the entire session.** It is treated as evidence
  the value leaked, and by then the successor may already be in someone else's hands. The legitimate user
  is signed out and signs in again.
- Refresh tokens exist in the database only as a SHA-256 hash. An adaptive password hash is deliberately
  not used: the token is 256 random bits, so there is no low-entropy secret for a cost factor to protect.

`GET /api/v1/auth/session` is how a client distinguishes a live session from an expired or revoked one
without inferring it from a failed domain call.

### Web session cookie

A browser must not keep a token where page script can read it, so the web client never sees its refresh
token. It declares itself with the request header **`X-Rikkaus-Client: web`** on `/auth/google`,
`/auth/refresh` and `/auth/logout`. Without that header a request is a **native** request and behaves
exactly as described above — the token in the body, no cookie.

| | Native (no header) | Web (`X-Rikkaus-Client: web`) |
|---|---|---|
| Sign-in and renewal response body | includes `refreshToken` | **omits** `refreshToken` |
| Refresh token delivered as | body field | `Set-Cookie: rikkaus_refresh=…` |
| `/refresh`, `/logout` read the token from | body `refreshToken` | body if present, otherwise the cookie |
| Access token | body `accessToken`, kept in memory, sent as `Authorization: Bearer` | same |

The cookie is `rikkaus_refresh`, `HttpOnly`, `Secure` (except under the `local` profile, which serves plain
http — `rikkaus.auth.refresh-cookie.secure`), `SameSite=Strict`, `Path=/api/v1/auth`, and
`Max-Age=2592000` (the 30-day refresh lifetime). Every renewal replaces it; reuse of a replaced value
revokes the whole session exactly as for a body token. Every `204` from `/logout` carries
`Set-Cookie: rikkaus_refresh=; Max-Age=0` so the browser drops it, even if the token was already revoked.

The web client calls the auth routes with `credentials: 'include'` and sends `{}` or no body to `/refresh`
and `/logout`. After a reload it has no access token, so its first call is `/refresh`; a `401` there means
signed out. Because the cookie is `SameSite=Strict`, the web app and the API must be **same-site** (same
scheme and registrable domain — `localhost:8081` and `localhost:8380` are; `app.rikkaus.vn` and
`api.rikkaus.vn` would be). A deployment that splits them across sites must revisit this.

| Request | Answer |
|---|---|
| Neither a body token nor a cookie | 400 `validation-failed`, `errors[0].field = refreshToken` |
| Cookie sent **without** `X-Rikkaus-Client: web` | 403 `forbidden`; the token is not read, so the session is untouched |
| `X-Rikkaus-Client: web` from an `Origin` not on the allowlist | 403 — `Invalid CORS request` (plain text) when a CORS mapping exists, `forbidden` problem otherwise; the token is not read |

**One limitation, stated plainly:** signing out revokes the ability to renew, not the access token already
issued. The access token is self-contained and verified without a database lookup, so it stays valid for the
remainder of its 15 minutes. `AuthenticationFlowIT` asserts this so it cannot change unnoticed.

### Deny by default — a change from the previous contract

The security chain now denies every route that is not explicitly permitted. Two consequences differ from
the pre-authentication behaviour:

| Request | Was | Is now |
|---|---|---|
| Unauthenticated request to an unknown path under `/api/v1` | 404 `not-found` | **401 `unauthorized`** |
| Any request carrying a malformed or expired bearer token, even to a public route | (not possible) | **401 `unauthorized`** |

The first is deliberate: an unauthenticated caller must not be able to map which paths exist. An
*authenticated* request to an unknown path still returns 404 `not-found`. The second is also deliberate — a
bad token is rejected rather than silently treated as anonymous, so clock skew or a rotated key surfaces as
one clear rejection instead of a confusing success.

The publicly reachable routes are exactly: `GET /api/v1/meta`, the three `POST /api/v1/auth/*` routes above,
`GET /actuator/health`, and — under the `local` profile only — `/v3/api-docs`, `/swagger-ui/**` and
`POST /api/v1/auth/dev-sign-in`.
`SecurityConfigurationIT` asserts each one individually, so widening the list requires editing a test.

`unauthorized` and `forbidden` are no longer reserved; both are reachable. `forbidden` is returned only by the
CSRF controls on the web session cookie above. MVP 0 has one role, and ownership failures still return
`not-found` — see below.

### Error detail language

Problem `detail` text is English, matching the rest of the taxonomy. The Vietnamese user-facing copy for
each state — expired session, revoked session, cancelled Google handoff, cross-user denial — is specified by
the accepted identity design and is mapped by the client from the `type` URN. Do not parse or display
`detail` as user copy; switch on `type`.

### CORS, cookies and CSRF

This was revisited together, as the earlier text required, when the web refresh cookie was introduced (issue
#41, Product Owner decision of 2026-11-22).

**CORS.** `/api/v1/auth/**` allows credentials for the exact allowlisted origins, because a browser drops a
credentialed cross-origin response otherwise. Every other route keeps `allowCredentials(false)`: the access
token travels in an `Authorization` header the client sets itself, so nothing there needs a cookie. The
allowlist is never a wildcard — the code takes configured values only, and an empty value registers no CORS
mapping at all. The auth mapping is registered before the general one because the first matching pattern
wins.

**CSRF.** The refresh cookie is the only credential a browser attaches on its own, so the only routes a
forged cross-site request could abuse are `/auth/refresh` and `/auth/logout`. Three independent controls
cover them:

1. `SameSite=Strict` — a browser never sends the cookie on a cross-site request.
2. The cookie is honoured only with `X-Rikkaus-Client: web`. An HTML form cannot set a custom header, and a
   script that sets one cross-origin triggers a preflight that only an allowlisted origin passes.
3. A web-mode request whose `Origin` is present and not allowlisted is refused before any token is read, so
   a refused request can neither rotate nor revoke a session.

Spring Security's synchronizer-token CSRF therefore stays disabled: it would need a second, script-readable
cookie or an extra round trip and would protect nothing these three do not.

### Local development sign-in

`POST /api/v1/auth/dev-sign-in` issues a real session — same token services, same rotation, same web cookie
— for a development account, without Google. It exists so developers and agents can test a client against
real data on a machine with no Google OAuth client.

- Registered **only under the `local` profile** (`@Profile("local")`), and hidden from every OpenAPI
  document. Under any other profile the path is unknown: 401 to an anonymous caller, 404 with a valid token.
- Body `{"email":"an.nguyen@example.com","displayName":"An Nguyễn"}`. `email` is required and must be an
  address; `displayName` is optional. The account is created on first use with the synthetic subject
  `local-dev|<email>`, which can never collide with a Google `sub`.
- Honours `X-Rikkaus-Client: web` exactly like `/auth/google`.

Step-by-step use is in [`manual-test-guide-auth.md`](manual-test-guide-auth.md).

## Ownership enforcement — implemented

Every user-owned query and mutation enforces ownership server-side, and the viewer's identity comes only
from the verified access token.

- A missing or invalid principal returns `urn:rikkaus:problem:unauthorized` (401).
- An authenticated principal without rights returns `urn:rikkaus:problem:forbidden` (403). Unreachable in
  MVP 0, which has a single role.
- **A resource owned by another user returns `not-found`, not `forbidden`** — and the response body is
  byte-identical to that of a record that genuinely does not exist. A 403 would confirm the record exists,
  turning any list of identifiers into an enumeration oracle.

Two mechanisms keep this true as slices are added:

- `OwnershipGuard` is the single enforcement point. It takes the detail text from the taxonomy rather than
  from the caller, so no slice can write a helpful-sounding message that reintroduces the disclosure.
- An ArchUnit rule fails the build if any controller method binds a user identifier from a `@PathVariable`
  or `@RequestParam`. `ARCHITECTURE_TECHNOLOGY_DECISIONS.md` requires never trusting a client-supplied
  `userId`; this makes that a compile-time guarantee rather than a review habit.

A later slice inherits the whole rule set by extending `OwnershipContract`, which asserts owner-reads-200,
non-owner-reads-404, non-owner-writes-404, anonymous-401, and the byte-identical-body property.

**What no static rule can guarantee** is that a slice calls `OwnershipGuard` at all. The contract test makes
doing so cheap; it cannot make omitting it impossible.

## Personal profile — implemented

| Method | Path | Body | Returns |
|---|---|---|---|
| `GET` | `/api/v1/profile` | — | `{ id, email, displayName }` |
| `PUT` | `/api/v1/profile` | `{ "displayName": "Trinh Nguyễn" }` | the profile after the change |

The display name is the only editable field. The email comes from the verified Google identity token
and is read-only here, so the request carries no `email` member at all rather than one the server
would have to ignore.

**The name you set survives the next Google sign-in.** `wealth.users` has two name columns.
`display_name` stays whatever Google reports and is still refreshed on every sign-in;
`preferred_display_name` holds what the user typed. `displayName` in every response is the preferred
one when it is set and the Google one otherwise. A single column would have been overwritten the next
time the user signed in, and the edit would have vanished with no error anywhere.

`GET /api/v1/auth/session` reports the same effective name, so the session probe and the profile
resource cannot disagree about what the user is called. **For a client that was reading
`displayName` from the session probe, the field's meaning has changed** even though its shape has not:
it is now the user's chosen name rather than Google's.

`displayName` must be non-blank and at most 120 characters. The bound exists because the column is
`TEXT` and has none of its own; without it the API would accept a megabyte of text into a field the
design renders on one line. Surrounding blank space is removed before storing, in the Unicode sense every
free-text field uses (a lone `U+00A0` included), so a name of nothing but blank space is a
`validation-failed` (`must not be blank`) rather than an empty greeting, and a `U+0000` is
`must not contain a null character` rather than a 500.

## Exchange-rate settings — implemented

| Method | Path | Body | Returns |
|---|---|---|---|
| `GET` | `/api/v1/settings/exchange-rate` | — | `{ baseCurrency, usdToVndRate, effectiveDate, updatedAt }` |
| `PUT` | `/api/v1/settings/exchange-rate` | `{ "usdToVndRate": 25100.000000, "effectiveDate": "2026-09-12" }` | the settings after the change |

`baseCurrency` is always `VND`. It is stored rather than implied, with a database check that refuses
any other value, so permitting a second reporting currency is a reviewed migration rather than a code
change — but it is not settable and the request carries no member for it.

**Two dates, and they mean different things.** `effectiveDate` is the date the *user* declares the rate
took effect. `updatedAt` is when the *server* stored that declaration. Both are reported, because the
point of the audit requirement is that they are separately visible: "the rate I entered this morning
for last Friday" is a real case.

**All three rate fields are `null` until the user declares a rate**, and the response is still `200`:

```json
{ "baseCurrency": "VND", "usdToVndRate": null, "effectiveDate": null, "updatedAt": null }
```

That is the designed rate-needed state. A `404` would make a user who has never saved look identical
to one who does not exist. The three fields also move together — there is no state where a rate has no
declared date, in the response, in the entity, or in the table.

Validation, each refused as `urn:rikkaus:problem:validation-failed` with the field named:

- `usdToVndRate` must be present and greater than zero.
- `usdToVndRate` must fit `NUMERIC(19, 6)` — at most 13 integer digits and 6 decimal places. Refusing
  it here is what keeps a value PostgreSQL cannot hold from arriving as a 500.
- `effectiveDate` must be present and **must not be in the future**. It is compared against today in
  `Asia/Ho_Chi_Minh`, not UTC: the declared date is a Vietnamese civil date, and judging it in UTC
  would refuse a user who declares today's rate at nine in the evening.

The rate is stored and returned as an exact decimal. A rate of `25100.000000` reads back from the
column as `25100.000000`, unrounded, because `ARCHITECTURE_TECHNOLOGY_DECISIONS.md` forbids binary
floating point for a value that multiplies into every USD holding a user owns.

### Ownership on a singleton resource

Both resources are singletons addressed by the access token: there is no identifier in either path and
no request parameter, so there is nothing a caller could substitute to reach another user. That makes
them the one shape `OwnershipContract` does not fit — it needs a path carrying a record id and a
well-formed path at which no record exists, and neither exists here. `OwnershipGuard.requireOwned` is
still applied to the loaded settings row as a second barrier against a later refactor introducing a
lookup that is not keyed by the viewer.

`GET /api/v1/settings/exchange-rate` creates the default row on a user's first read. It is a write on
exactly one request per user, it is idempotent because the owner is the primary key, and it is done
here rather than at sign-up so the identity slice needs no knowledge that this slice exists — the
ArchUnit slice rule forbids that dependency, and inverting it would mean every new feature slice
editing the sign-in path to seed its own row.

## Asset catalog — implemented

The first domain resource. Five routes, all under `bearerAuth`, all owner-scoped by the token.

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/assets` | — | 200, the viewer's catalog as an array |
| `POST /api/v1/assets` | the six required fields, plus any of the five optional common ones and any instrument field the category accepts | 201, the asset, with `Location` |
| `GET /api/v1/assets/{assetId}` | — | 200, the asset |
| `PUT /api/v1/assets/{assetId}` | the editable metadata and instrument fields | 200, the asset as it now stands |
| `DELETE /api/v1/assets/{assetId}` | — | 204 |

### The eleven categories

`CASH`, `BANK_ACCOUNT`, `TERM_DEPOSIT`, `LISTED_SECURITIES`, `BOND`, `INVESTMENT_FUND`, `REAL_ESTATE`,
`PRIVATE_BUSINESS_EQUITY`, `VEHICLE_OR_VALUABLE_ASSET`, `COLLECTIBLE`, `OTHER_ASSET`.

The same eleven are a check constraint in `V4__assets.sql`, so a twelfth needs a reviewed migration
rather than a code change. No Vietnamese label is published: the client maps each constant to the copy
the accepted design specifies, and a second mapping on the server would be product copy that nothing
keeps in step with the first.

### Fields

| | |
|---|---|
| Required | `name` (≤120 chars), `category`, `currentValue`, `currency`, `valuationDate`, `liquidity` |
| Optional, every category | `purchaseValue`, `purchaseDate`, `quantity`, `institution` (≤160), `notes` (≤2000) |
| Optional, by category | `symbol` (≤32), `costPerUnit`, `currentPricePerUnit`, `interestRate`, `termMonths`, `maturityDate` — see the matrix below |
| Enumerated | `currency` is `VND` or `USD`; `liquidity` is `HIGH`, `MEDIUM` or `LOW` |
| Exact decimals | `currentValue` and `purchaseValue` are `NUMERIC(19, 2)`; `quantity`, `costPerUnit` and `currentPricePerUnit` are `NUMERIC(19, 6)`; `interestRate` is `NUMERIC(7, 4)`. The `@Digits` bounds in the request records mirror those columns, so an over-precise value is a named `validation-failed` rather than a 500 from PostgreSQL |

`currentValue` must be **greater than zero** (`must be greater than zero`; design copy
`Nhập giá trị lớn hơn 0.`). The Product Owner chose this on 29/11/2026: an emptied or fully disposed
holding is deleted rather than kept at `0`. Zero and negative are both refused; negative also because a negative asset is a liability and that is issue #16's own table rather
than a sign convention on this one. `quantity` must be strictly positive when present.

### The instrument fields, and which categories accept them

Six optional fields serve the categories where an instrument position is meaningful. The first four arrived
with issue #56 and their columns are in `V14__asset_instrument_details.sql`. They describe the
holding, not a valuation: they live on the asset row only, never on a valuation record, and recording
a valuation neither reads nor changes them.

| Category | `symbol` | `costPerUnit` | `currentPricePerUnit` | `interestRate` | `termMonths`, `maturityDate` |
|---|---|---|---|---|---|
| `LISTED_SECURITIES` | accepted | accepted | accepted | refused | refused |
| `BOND` | accepted | accepted | accepted | accepted | refused |
| `INVESTMENT_FUND` | accepted | accepted | accepted | refused | refused |
| `TERM_DEPOSIT` | refused | refused | refused | accepted | accepted |
| `OTHER_ASSET` | accepted | accepted | accepted | accepted | refused |
| `CASH`, `BANK_ACCOUNT`, `REAL_ESTATE`, `PRIVATE_BUSINESS_EQUITY`, `VEHICLE_OR_VALUABLE_ASSET`, `COLLECTIBLE` | refused | refused | refused | refused | refused |

This is the accepted design's visibility matrix, enforced rather than only drawn, cell for cell. A
refused field returns `validation-failed` with `{"field": "<the field>", "message": "must not be set
for this asset category"}`, and every refused field in one body arrives in one response rather than
one per round trip. The rule lives on `AssetCategory` as `allowsInstrumentPricing()`,
`allowsRate()` and `allowsDepositTerm()`, and again as check constraints, so a caller that is not the
API is refused too.

Three cells read oddly enough to say out loud:

- **`LISTED_SECURITIES` refuses `interestRate`.** A listed share has no rate, and a field here would
  invite a dividend yield that nothing in MVP 1A calculates.
- **`INVESTMENT_FUND` refuses `interestRate`.** The matrix cell is an optional note, not a rate field.
  A fund's expected return belongs in `notes`, where no reader mistakes it for a computed figure.
- **`OTHER_ASSET` accepts all four.** Its matrix cell is hidden-by-default, which is a statement about
  the form and not a prohibition.

`quantity` is not in that table on purpose. It is a common optional field accepted on every category
since issue #53, and the backbone lists it in both the common-optional and the instrument sets because
it is one datum; a second quantity would make "how many units" a question with two answers.

`interestRate` is a **percent per year**, not a fraction: `6.2500` is 6.25%. It is bounded to `0`
through `100` inclusive, because a rate above that is a data-entry error — a user who meant 6.25 and
typed 625 — and the bound turns that into a named refusal rather than a figure a later report presents
as real. The two per-unit prices accept `0` and refuse negatives: a unit price of zero is a real quote, and
a negative one is a sign error.

**The deposit term** (`V18__asset_deposit_term.sql`, issue #227) answers how long a term deposit
runs. `termMonths` is a whole number of months from `1` to `600`; `maturityDate` is the date the
deposit matures, may be in the future, and must not be earlier than `purchaseDate` (`must not be
earlier than the purchase date`). Both are stored exactly as sent and neither is derived from the
other on the server, because a bank's maturity is not always the deposit date plus the term. The
mobile form proposes `purchaseDate` plus `termMonths` as the maturity and keeps a date the user
entered themself; that is a client convenience, not a rule of this resource.

**Nothing is derived from them.** `currentValue` is the asset's current valuation record — the figure
the user declared, through `POST /api/v1/assets` or the valuation history — and is never `quantity ×
currentPricePerUnit`. Changing `currentPricePerUnit` through `PUT` does not record a valuation. An asset reporting a quantity of `500`, a current price per unit of
`24150.000000` and a current value of `12000000.00` is stored and returned exactly as sent, although
the product is `12075000`. There is no accrued interest, no yield, no gain or loss and no performance
figure anywhere in this resource, and no market-price integration in MVP 1A.

A `symbol` of only blank space is cleaned to `null` before the category rule runs, so a user who
typed nothing into an optional field is not told their category refuses it. A `symbol` containing a
null character is refused by name rather than failing inside the PostgreSQL driver, as the three
common free-text fields already are.

Dates are judged as Vietnamese civil dates in `Asia/Ho_Chi_Minh`, exactly as the declared
exchange-rate date is: `valuationDate` and `purchaseDate` may not be in the future, and `purchaseDate`
may not be later than `valuationDate`. A request with two date problems returns both in one `errors`
array. On `PUT`, the purchase date is judged against the **earliest valuation ever recorded** for the
asset, not only the current one, so a back-dated record in the history can never end up before the
purchase; the message is the same `must not be later than the valuation date`.

### The valuation is not edited; it is recorded

`PUT` accepts `name`, `liquidity`, `purchaseValue`, `purchaseDate`, `quantity`, `institution`,
`notes` and the four instrument fields. It does **not** accept `currentValue`, `currency`,
`valuationDate` or `category`.

Because the body carries no category, the instrument fields are judged against the asset's **stored**
one. An edit that sends a field the stored category refuses is a `validation-failed` naming it, and
ownership is resolved first, so a non-owner's request answers `not-found` rather than revealing which
category the asset is in.

That is the accepted design for issue #51 — the current value is read-only in the edit form — and a new
value goes through the valuation history below instead. `currentValue`, `currency` and `valuationDate`
on an asset are a copy of its **current valuation record**, written in the same transaction as that
record; nothing else writes them. Those members are absent from `UpdateAssetMetadataRequest`, and the
only mutator `Asset` has for them takes a stored record rather than loose values.

Creating an asset also writes the first record of its history, so `POST /api/v1/assets` now accepts two
optional members alongside `valuationDate`: `usdToVndRate` and `rateEffectiveDate`, the rate snapshot
for that first record. They obey the rules the history section states. They and the four instrument fields
above are the two additions to the catalog's contract since it shipped.

Two further things about `PUT`:

- **It is a replacement, not a patch.** An optional field omitted from the body is cleared, the four
  instrument fields included. That is what makes "remove my note" and "I recorded the wrong ticker"
  expressible without a sentinel value.
- **A frozen member sent anyway is silently dropped**, not rejected. It is an unknown property, and
  Spring Boot's own default is to ignore one. Nothing is applied and nothing is reported, so a client
  must not read a `200` as confirmation that a value it sent was stored.

### No conversion, no totals

An asset reports the amount the user entered and the currency they entered it in. There is no
converted VND figure, no exchange rate and no portfolio total anywhere in this resource.

The rate belongs to the settings resource, which the ArchUnit slice rule forbids the assets slice from
depending on, and the client has already read it from `GET /api/v1/settings/exchange-rate`. Converting
here would also mean storing or recomputing a figure whose rate nobody could see.

### Errors specific to this resource

- An unrecognised `category`, `currency` or `liquidity` is **`malformed-request`, not
  `validation-failed`**, and carries no `errors` array. Jackson cannot construct the request record at
  all, so the failure happens before bean validation runs. Switch on `type`, not on the status.
- A `\u0000` anywhere in `name`, `institution` or `notes` is `validation-failed` naming that field,
  with `must not contain a null character`. PostgreSQL cannot hold that byte in a `text` column, and
  refusing it here is what keeps it a named 400 rather than a 500 from the driver. It is refused, not
  stripped: dropping a character and answering 201 would store something other than what was sent. An
  unpaired surrogate, by contrast, is accepted and stored — that one PostgreSQL takes without
  complaint, so there is no rule against it.
- A `name` that is blank once leading and trailing blank space is removed is `validation-failed` with
  `must not be blank`. **Blank here is wider than `@NotBlank`'s own definition**: it includes every
  Unicode space separator and the zero-width `U+200B`, `U+2060` and `U+FEFF`, so a name of a single non-breaking space is refused rather than creating an
  asset that renders as an empty row. The optional text fields are cleaned the same way, and one left
  with nothing becomes `null`.
- Another user's asset identifier answers `not-found`, for reads and for writes, with a body that
  differs from a genuinely missing identifier's only in `instance` and `correlationId`.
- A second `DELETE` of the same identifier answers `not-found` rather than `204`. A deleted identifier
  is treated exactly like one that never existed. **Two deletes that overlap** — what a double-tapped
  confirm button sends — give one `204` and `not-found` to the rest, as does a `PUT` racing a `DELETE`.
  This is explicit rather than incidental: without it the losing request raises a stale-state failure
  that reaches the client as a 500, which it did for 73 of 100 requests when it was measured.
- **There is no row version and no edit-conflict detection.** Two overlapping `PUT`s both succeed and
  the last writer wins, silently. One pilot user on one device makes that acceptable for now;
  introducing a conflict response is a product decision about concurrent editing, not a defect here.
  What a `PUT` can **not** do is roll back a valuation: it takes the same row lock an append takes, so
  an edit and an append that overlap are applied one after the other and the catalog's value stays the
  current record's. This was a review finding, measured as ten rounds of one `PUT` against one `POST`
  with the snapshot correct after every round.
- `GET` on the collection takes the optional search, filter and sort parameters described in
  [Search & basic filters](#search--basic-filters--implemented). There is no pagination.

### Verified by hand, not by the suite

**One thing to know before consuming a money field.** `currentValue`, `purchaseValue` and `quantity`
are published as bare JSON numbers. `NUMERIC(19, 2)` permits 17 integer digits, which is past
JavaScript's exact-integer range of about `9.007e15`, so a value above that would be rounded by
`JSON.parse` even though the server and the database hold it exactly. Realistic Vietnamese portfolio
figures are several orders of magnitude below the boundary, so no string encoding was introduced for
it; a client that ever needs the full column range should read these as strings.

No automated test exercises any of these five routes, the instrument fields included. The resource
shipped on Product Owner direction with manual verification only, in two companion procedures that
together are a full regression run:

- [`docs/manual-test-guide-assets.md`](manual-test-guide-assets.md) covers the common fields, the five
  routes, ownership and the protocol cases. `plans/reports/manual-verification-261103-2231-GH-53-asset-catalog-common-crud.md`
  is what it returned on the implementing run — 70 cases, 64 through HTTP and 6 straight into
  PostgreSQL.
- [`docs/manual-test-guide-asset-instrument-details.md`](manual-test-guide-asset-instrument-details.md)
  covers the four instrument fields and the category matrix.
  `plans/reports/manual-verification-261110-0844-GH-56-type-specific-asset-details.md` is what it
  returned on the implementing run, and `plans/reports/manual-verification-261122-1607-GH-56-type-specific-asset-details-rebased.md` is the
  full rerun after the slice was rebased onto the valuation history — 118 cases, the instrument guide
  in full plus a smoke pass over the valuation guide.

## Asset valuation history — implemented

Every change to an asset's value is a new record, and no record is ever changed or removed. Three
routes, all under `bearerAuth`, all reached through an asset the viewer owns.

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/assets/{assetId}/valuations` | — | 200, every record, current first |
| `POST /api/v1/assets/{assetId}/valuations` | `value`, `currency`, `effectiveDate`, and optionally `usdToVndRate`, `rateEffectiveDate`, `note`, `correctsValuationId` | 201, the record, with `Location` |
| `GET /api/v1/assets/{assetId}/valuations/{valuationId}` | — | 200, the record |

There is **no `PUT`, `PATCH` or `DELETE`** on either path; each answers `method-not-allowed`. The table
behind them refuses an `UPDATE` and a direct `DELETE` with a trigger, so the rule holds for callers that
are not the API too. The history goes only with its asset: deleting an asset still cascades, exactly as
issue #53's plain delete did.

A record:

```json
{
  "id": "adaafe49-77f5-45d2-b70b-cfcef3871311",
  "assetId": "0422ee6a-d5c0-4922-b881-165401371cb1",
  "value": 21250.00,
  "currency": "USD",
  "effectiveDate": "2026-09-14",
  "usdToVndRate": 25100.000000,
  "rateEffectiveDate": "2026-09-12",
  "note": "Cập nhật số dư sau khi đối chiếu sao kê.",
  "correctsValuationId": null,
  "current": true,
  "recordedAt": "2026-11-14T10:42:38.031962Z"
}
```

### Which record is current

Exactly one record of an asset carries `current: true`: the one with the **latest `effectiveDate`**,
and between two on the same date the **later `recordedAt`**. The list is returned in that order, so the
current record is always first. The asset's `currentValue`, `currency` and `valuationDate` are a copy of
that record's, written in the same transaction, so reading the catalog and reading the history can never
disagree. Appends to one asset are serialised by a row lock, and this was measured: four concurrent
appends, five rounds, the snapshot equal to the marked record every time.

Three consequences a client should rely on:

- **A back-dated record changes nothing but the history.** Posting a value dated before the current
  record's date answers `201` with `current: false`, and the asset is not written — its `updatedAt`
  does not move. This is how last year's values are entered for a trend.
- **A same-day record supersedes.** Two records on one date are a correction and its original; the
  later recorded is current. The design's "Hiện tại" mark is this flag, not a position the client works
  out.
- **The first record is written when the asset is.** An asset always has at least one record, with the
  asset's `createdAt` as its `recordedAt`. Assets that existed before this resource did were given
  theirs by the migration, from their own snapshot, with no rate — the *partial* state below.

### Corrections

To correct a record, post the right value with `correctsValuationId` naming the wrong one and the reason
in `note`. The original stays exactly as it was and stays readable; the new record points at it. A
correction **requires a note** — `note` / `must be given when correcting a valuation` — because the
accepted design makes *Lý do điều chỉnh* mandatory. `correctsValuationId` must name a record **of this
asset**; a missing identifier, a record of another of the viewer's assets and a record of another user's
asset all answer the same `must identify a valuation of this asset`, byte-identical apart from
`correlationId`. The table enforces the same rule with a composite foreign key.

### The rate snapshot

`usdToVndRate` and `rateEffectiveDate` are the rate **the user applied** when recording this value —
the design's *Tỷ giá USD/VND đã dùng* — sent by the client, not read from the settings resource. The
assets slice may not depend on settings, and a stored rate is an audit fact about this record rather than
a pointer to whatever the settings rate later becomes.

- **Both or neither.** A rate without its date is `rateEffectiveDate` / `must be given together with
  usdToVndRate`; a date without its rate is the mirror image.
- **Only on a USD record.** On a VND record both are refused with `must be absent for a VND valuation`.
- **Both may be absent on a USD record.** That is the design's *partial* state, not an error, and it is
  the state of every USD asset created before this resource existed. The client renders it as the
  design's *Thiếu rate metadata* row.
- `usdToVndRate` must be greater than zero and fit `NUMERIC(19, 6)`; `rateEffectiveDate` must not be in
  the future.

There is still **no converted VND figure** anywhere. The client multiplies `value` by `usdToVndRate`
and shows the chain, as the design's reconciliation table does: 21.250 USD × 25.100 = 533.375.000 VND.

### Validation, each a named `validation-failed`

- `value` is required, **greater than zero** (`must be greater than zero`, as on `currentValue`), at most 17
  integer digits and 2 decimals.
- `currency` is required and **must be the asset's** — `must match the asset's currency`. A holding's
  currency is a property of the holding and `purchaseValue` is denominated in it. The record still
  stores the currency, as the backbone requires, so relaxing this later needs no migration.
- `effectiveDate` is required, must not be in the future (judged in `Asia/Ho_Chi_Minh`, as every date
  here is) and `must not be earlier than the purchase date` when the asset has one.
- `note` is at most 2000 characters, trimmed of blank space in the wide sense the catalog already uses,
  stored as `null` when nothing is left, and refused with `must not contain a null character` for a
  `\u0000`.
- An unrecognised `currency` is `malformed-request`, as on the catalog.
- Several problems come back in one `errors` array. A VND currency on a USD asset with a future date and
  a rate produced four entries in one response.

### Ownership

Ownership is decided on the asset, by the same guard the catalog uses, and a record is reachable only
through its own asset. Another user's asset answers `not-found` on all three routes with the body a
missing asset produces. A record identifier under the **wrong asset** — another of the viewer's own, or
anybody else's — is `not-found` too, so a valuation identifier is never a way around the ownership of
the asset it belongs to. Seven such bodies were compared in the run and differed only in `instance` and
`correlationId`.

### Verified by hand, not by the suite

No automated test exercises these three routes, on the same Product Owner direction as the catalog.
[`docs/manual-test-guide-asset-valuations.md`](manual-test-guide-asset-valuations.md) is the
reproducible procedure and
`plans/reports/manual-verification-261114-1716-GH-59-asset-valuation-history.md` is what it returned on
the implementing run — 84 cases, 71 through HTTP, 2 concurrency probes and 11 straight into PostgreSQL.

## Liability catalog — implemented

The second domain resource, built on the asset catalog's shape. Five routes, all under `bearerAuth`,
all owner-scoped by the token.

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/liabilities` | — | 200, the viewer's catalog as an array |
| `POST /api/v1/liabilities` | the four required fields, plus any of the nine optional ones | 201, the liability, with `Location` |
| `GET /api/v1/liabilities/{liabilityId}` | — | 200, the liability |
| `PUT /api/v1/liabilities/{liabilityId}` | every field except `category` | 200, the liability as it now stands |
| `DELETE /api/v1/liabilities/{liabilityId}` | — | 204 |

### The six categories

`BANK_LOAN`, `PERSONAL_LOAN`, `MARGIN_LOAN`, `CREDIT_CARD_BALANCE`, `GUARANTEE_OBLIGATION`,
`OTHER_LIABILITY`. The same six are a check constraint in `V7__liabilities.sql`. No Vietnamese label is
published; the client maps each constant to the accepted design's copy.

**The category drives no server-side rule.** The accepted design lets the form offer *không áp dụng*
for the schedule and the maturity only on a credit card balance and a guarantee obligation, and says
in the same table *không tự suy đoán theo danh mục*. That is a rule about what the form shows. Every
term and schedule field below is optional for every category, so a margin loan with no maturity and a
bank loan whose schedule the user has not entered yet are both storable.

### Fields

| | |
|---|---|
| Required | `name` (≤120 chars), `category`, `outstandingBalance`, `currency` |
| Required for USD, refused for VND | `usdToVndRate`, `rateEffectiveDate` — the rate this liability is converted at |
| Terms, optional | `interestRate`, `startDate`, `maturityDate` |
| Schedule, optional | `recurringPaymentAmount`, `recurringPaymentFrequency`, `nextPaymentDate` |
| Also optional | `collateralAssetId`, `notes` (≤2000) |
| Enumerated | `currency` is `VND` or `USD`; `recurringPaymentFrequency` is `MONTHLY`, `QUARTERLY`, `SEMIANNUAL` or `YEARLY` |
| Exact decimals | `outstandingBalance` and `recurringPaymentAmount` are `NUMERIC(19, 2)`; `interestRate` is `NUMERIC(7, 4)`; `usdToVndRate` is `NUMERIC(19, 6)` (`@Digits(13, 6)`, as on asset valuations). The `@Digits` bounds mirror the columns, so an over-precise value is a named `validation-failed` |

`outstandingBalance` must be **greater than zero** on create and on `PUT` —
`outstandingBalance: must be greater than zero`, the server side of the design's *Nhập dư nợ lớn hơn
0.* (Changed 2026-11-29 by Product Owner decision; until then zero was accepted. The table's check
constraint still reads `>= 0`, so a row saved at `0` before the change stays readable, and its next
edit must give a positive balance.) `interestRate` is a **percentage per year** as the user states it, `8.5` meaning
8.5 % per annum; zero is accepted (an interest-free loan), negative is not, and nothing accrues from
it. `recurringPaymentAmount` must be strictly positive when present and is the total due each period,
not split into principal and interest.

**Amounts come back at column scale on every response, including the 201.** A rate sent as `8.5` is
echoed as `8.5000` and a balance sent as `2400000000` as `2400000000.00`, so the create response and a
later read are the same document. (The asset catalog echoes the create body as sent; that difference
is recorded here rather than hidden.)

### The USD rate on a liability

Since 2026-11-29 (Product Owner decision, Epic #2) each USD liability carries **its own rate**, the
design's *Tỷ giá USD/VND \** and *Ngày tỷ giá \**, and the wealth snapshot converts it at that rate,
never at the settings rate: `10.000 USD × 25.100 = 251.000.000 ₫, tỷ giá ngày 12/09/2026`.

| Request | Result |
|---|---|
| `USD` with both members | stored; `usdToVndRate` echoed at six decimals (`25100.000000`) |
| `USD` with neither | `usdToVndRate` and `rateEffectiveDate`: `must be present for a USD liability` |
| `USD` with one | the missing one: `must be given together with usdToVndRate` / `… with rateEffectiveDate` |
| `VND` with either | each one sent: `must be absent for a VND liability` |
| `rateEffectiveDate` after today in `Asia/Ho_Chi_Minh` | `rateEffectiveDate: must not be in the future` |
| `usdToVndRate` of `0` or less | `usdToVndRate: must be greater than zero` |

The pairing and future-date messages are the asset valuation's (`InputRules.rateSnapshotErrors`); the
"required for USD" rule is the liability's own. `V16__liability_usd_rate.sql` adds the two columns with
the same check constraints as `wealth.asset_valuations` (positive, both-or-neither, never on VND).

**Rows that existed before.** V16 copied each owner's settings rate and its effective date onto their
existing USD liabilities, which is the rate the snapshot had been converting them at, so no total
moved. A USD liability whose owner had declared no rate keeps `usdToVndRate: null` and
`rateEffectiveDate: null`; the snapshot leaves it unconverted exactly as before (excluded, totals
`null`), and its next `PUT` must supply a rate. "Required for USD" is therefore an API rule, not a
database constraint.

### Three rules that relate fields

Each is `validation-failed` naming the offending field, and a request that breaks several gets them
all in one `errors` array:

- `maturityDate` must not be before `startDate` — `must not be before the start date`. Equal is allowed.
- `nextPaymentDate` must fall inside the term when the term is given: `must not be before the start
  date`, or `must not be after the maturity date`. It **may be in the past**; an overdue payment is a
  state the design shows, not an input error. With no `startDate` or `maturityDate` it is unconstrained.
- `recurringPaymentAmount` and `recurringPaymentFrequency` come as a pair. One without the other names
  the missing one: `recurringPaymentFrequency: must be present when a recurring payment amount is
  given`, or `recurringPaymentAmount: must be present when a recurring payment frequency is given`.

No date is compared with today. A loan that starts next month is a signed contract, not a mistake.

### The collateral

`collateralAssetId` is the identifier of an asset from `GET /api/v1/assets`, and it **must be the
signed-in user's**. Any other value — another user's asset or an identifier that exists nowhere — is
`validation-failed` with `collateralAssetId: must identify an asset the signed-in user owns`, and the
two cases produce the same body apart from `correlationId`. It is a `validation-failed` and not a
`not-found` because the resource the request addresses, the liability, is fine; one value in the body is
wrong. One message for both cases is deliberate: the alternative would make this field an oracle for
which asset identifiers exist, the disclosure the ownership rule on the path refuses.

The check is re-run on every `PUT`, not only when the link is first made.

**Deleting the pledged asset does not delete the liability.** The foreign key is `ON DELETE SET NULL`:
the liability survives and reads back with `collateralAssetId: null`, the same as one that never had
collateral. The asset's `DELETE` says so first: it answers `409 linked-records` naming this liability
until the client sends `confirm=true` — see *Deletion impact and linked-record confirmation*. A client
that shows "collateral: Căn hộ Thảo Điền" from its own asset list should expect that name to disappear
when the asset does.

### `PUT` replaces everything but the category

`PUT` accepts every field of the create body except `category`, which is chosen once in the create
flow's picker. The balance and the currency **are** editable here — there is no append-only balance
history for liabilities the way issue #57 introduces one for asset valuations, and the accepted
design's edit screen offers *Dư nợ hiện tại* directly.

- **It is a replacement, not a patch.** An optional field omitted from the body is cleared. Omitting
  `collateralAssetId` unlinks the collateral; omitting `recurringPaymentAmount` and
  `recurringPaymentFrequency` together removes the schedule.
- A `category` sent anyway is silently dropped, as an unknown property, and the stored category is
  unchanged. Do not read a `200` as confirmation that it was applied.

### Listing order

`GET /api/v1/liabilities` returns the catalog **soonest `nextPaymentDate` first**, liabilities with no
next payment date after all of those, and ties broken by `name`. The order is the server's so the
"sắp đến hạn" rows the design surfaces are at the top without the client sorting. No pagination;
search, filter and other orders are in [Search & basic filters](#search--basic-filters--implemented).

### Errors specific to this resource

- An unrecognised `category`, `currency` or `recurringPaymentFrequency` is **`malformed-request`**,
  as on the asset catalog, and a `collateralAssetId` that is not a UUID is `malformed-request` too.
- `\u0000` in `name` or `notes`, and a `name` that is blank once Unicode space separators are
  removed, are refused exactly as the asset catalog refuses them. `notes` is stripped and becomes
  `null` when nothing is left.
- Another user's liability identifier answers `not-found`, for reads and writes, with a body that
  differs from a genuinely missing identifier's only in `instance` and `correlationId`.
- A second `DELETE` answers `not-found`. Overlapping deletes give one `204` and `not-found` to the
  rest, never a 500 — the flush-inside-the-transaction fix from the asset catalog is applied here too.
- There is no row version and no edit-conflict detection, for the reason given under the asset catalog.
- **Nothing is computed.** No amortisation table, no principal and interest split, no interest
  accrual, no VND conversion of a USD balance, no total across liabilities. Those belong to issues
  #74, #77 and #65; the wealth snapshot converts a USD liability at its own `usdToVndRate`.

### Verified by hand, not by the suite

No automated test exercises any of these five routes. The resource shipped on Product Owner
direction with manual verification only:
[`docs/manual-test-guide-liabilities.md`](manual-test-guide-liabilities.md) is the reproducible
procedure and
`plans/reports/manual-verification-261114-1735-GH-62-liability-catalog-schedules-collateral.md` is
what it returned on the implementing run. The same caveat about money as bare JSON numbers above
JavaScript's exact-integer range applies to `outstandingBalance` and `recurringPaymentAmount`.

## Cash-flow entries — implemented

A domain resource built on the asset and liability catalogs' shape. Five routes, all under `bearerAuth`, all owner-scoped by the token. An entry
is the user's statement of one income or expense and when it applies; a recurring entry is **one row**,
not one row per month.

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/cash-flow-entries` | — | 200, the viewer's entries as an array, newest `effectiveDate` first, then newest `createdAt` |
| `POST /api/v1/cash-flow-entries` | the six required fields, `recurrence` when recurring, plus any of the optional ones | 201, the entry, with `Location` |
| `GET /api/v1/cash-flow-entries/{entryId}` | — | 200, the entry |
| `PUT /api/v1/cash-flow-entries/{entryId}` | the same body as `POST` | 200, the entry as it now stands |
| `DELETE /api/v1/cash-flow-entries/{entryId}` | — | 204 |

### The sixteen categories, tied to their type

Income: `SALARY`, `BUSINESS_INCOME`, `RENTAL_INCOME`, `DIVIDEND`, `DEPOSIT_INTEREST`,
`BOND_OR_FUND_INCOME`, `OTHER_INCOME`. Expense: `LIVING_COSTS`, `HOUSING`, `EDUCATION`, `HEALTHCARE`,
`INSURANCE`, `TAX_AND_FEES`, `DEBT_PRINCIPAL_PAYMENT`, `INTEREST_PAYMENT`, `OTHER_EXPENSE`.

`category` must belong to `entryType`. `SALARY` under `EXPENSE` is a `validation-failed` naming
`category` (`must belong to the entry type`), not a negative salary. The same pairing is a check
constraint in `V8__cash_flow_entries.sql`. No Vietnamese label is published, for the reason the asset
catalog gives.

### Fields

| | |
|---|---|
| Required | `entryType` (`INCOME` \| `EXPENSE`), `category`, `amount`, `currency` (`VND` \| `USD`), `timing` (`ONE_TIME` \| `RECURRING`), `effectiveDate` |
| Conditional | `recurrence` (`MONTHLY` \| `QUARTERLY` \| `YEARLY`): **required** when `timing` is `RECURRING`, **refused** when it is `ONE_TIME` |
| Optional | `endDate` (recurring only), `linkedAssetId` **or** `linkedLiabilityId` (at most one), `notes` (≤2000) |
| Exact decimal | `amount` is `NUMERIC(19, 2)` and must be greater than zero; `@Digits` mirrors the column so an over-precise value is a named `validation-failed`. The response always carries two decimals, so `45000000` reads back as `45000000.00` on the create response and on every later read |

There is **no `name`**. The MVP Backbone lists nine attributes for an entry and a name is not one; the
accepted design's quick-entry form has no field for one. `notes` is where "Lương tháng" goes.

### One-time and recurring

`effectiveDate` is the one date a one-time entry has and the start date of a recurring one. **It may be
in the future**: an expected salary from next January is a legitimate entry and is exactly the input
the three-month forecast needs. This differs deliberately from `valuationDate` on an asset.

A one-time entry carrying `recurrence` or `endDate` is refused, each as its own `errors` entry
(`must be omitted for a one-time entry`). A recurring entry without `recurrence` is refused
(`must be present for a recurring entry`). `endDate` may equal `effectiveDate` — a recurrence of one
occurrence — but may not precede it (`must not be before the effective date`). Omitting `endDate` on a
recurring entry means open-ended.

**Every cross-field problem is reported at once.** A request with three mistakes returns one `errors`
array with three entries, so the form can mark every field in one round trip.

### The optional link

An entry may refer to **one** of the viewer's records: `linkedAssetId` for an asset (rent from an
apartment, dividends from a holding) or `linkedLiabilityId` for a liability (a mortgage's principal or
interest payment). Never both: sending the two together is refused on `linkedLiabilityId` with
`must not be combined with linkedAssetId`, and the table holds the same rule as
`cash_flow_entries_links_at_most_one_record`.

Each identifier must be a record the signed-in user owns. One that belongs to someone else and one that
does not exist both return the **same** `validation-failed` entry — `linkedAssetId` /
`must reference one of the signed-in user's assets`, or `linkedLiabilityId` /
`must reference one of the signed-in user's liabilities` — for the reason ownership failures return
`not-found`: a different answer would confirm which identifiers exist. The response carries the
identifier only, never the linked record's name or balance. The check is a query on the two columns
the foreign key already depends on, because the slice rule forbids `cashflow` importing `assets` or
`liabilities`.

Deleting the linked record does not delete the entry. Both foreign keys are `ON DELETE SET NULL`, the
same choice the liability catalog made for its collateral, so the entry survives with the link set to
`null`. The asset's or liability's `DELETE` names the entries it would unlink and refuses with
`409 linked-records` until confirmed — see *Deletion impact and linked-record confirmation*.

A link is a reference and nothing more. Linking an interest payment to a mortgage does not derive the
amount from the liability's recurring payment, and the liability's own schedule is not turned into
entries; reconciling the two belongs to issues #74 and #77.

### `PUT` replaces everything

The body is the same record as `POST`, and nothing is frozen after creation — unlike an asset's
valuation, no append-only history owns any of these values — so `entryType`, `category` and `amount`
may all change. An optional member omitted from the body is cleared. An unknown member sent anyway is
silently dropped, as on every other route.

### No conversion, no totals, no expansion

An entry reports the amount the user entered and the currency they entered it in. Converting a USD
entry to VND is the client's, with the rate from `GET /api/v1/settings/exchange-rate`. Monthly totals
are issue #77 and the forecast is issue #80. Search and filter parameters on the collection are
described in [Search & basic filters](#search--basic-filters--implemented). The dates a recurring
entry falls on are a separate read-only
resource, described next.

## Cash-flow occurrences — implemented

A read-only, derived resource (issue #74). One route, under `bearerAuth`, owner-scoped by the token.
It expands every entry the viewer owns into the dates it falls on within a window of days. Nothing is
stored: occurrences are computed on every read, so editing or deleting an entry changes its
occurrences on the next request. There is no migration and no table.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/cash-flow-occurrences` | `from`, `to`, both required, `YYYY-MM-DD` | 200, the occurrences as an array, earliest `occurrenceDate` first, then `sourceEntryId` as text; `[]` when none |
| `GET /api/v1/cash-flow-occurrences/preview` | `recurrence` (`MONTHLY`, `QUARTERLY`, `YEARLY`) and `effectiveDate` required; `endDate` optional, not before `effectiveDate`; `count` 1–24, default 6 | 200, `{occurrences: [{occurrenceDate, sequence, shiftedToMonthEnd}], continues}` for a rule that is not saved: the same rules as the list, nothing read or stored. The entry form uses it so the client never expands a rule (issue #73) |

### Fields

| Field | Meaning |
|---|---|
| `sourceEntryId` | The entry this occurrence comes from. `GET /api/v1/cash-flow-entries/{sourceEntryId}` reads it |
| `occurrenceDate` | The calendar date it falls on |
| `sequence` | Its position in the entry's series counted from `effectiveDate`, starting at 1. Always 1 for a one-time entry |
| `shiftedToMonthEnd` | `true` when the entry's day of month does not exist in this month and the occurrence was moved to the month's last day |
| `entryType`, `category`, `amount`, `currency`, `recurrence` | Copied from the entry as it stands. `amount` is in the entry's own currency, two decimals, never converted; `recurrence` is `null` for a one-time entry |

An occurrence has **no identifier of its own**. The pair (`sourceEntryId`, `occurrenceDate`) is unique and
stable as long as the entry's rule does not change; `sequence` is stable under the same condition.

### Boundary rules

These are the rules that decide whether an occurrence is counted twice, so they are stated exactly.

1. **`effectiveDate` is included.** The first occurrence of a recurring entry falls on it. A one-time
   entry has exactly one occurrence, on it.
2. **`endDate` is included.** An occurrence that falls on the end date is produced; nothing after it is.
   An end date the day before an occurrence ends the series one occurrence earlier.
3. **A missing day moves back to the month's last day, never into the next month.** Occurrence *n* is
   `effectiveDate` plus *n* × 1, 3 or 12 months, always counted from `effectiveDate` and never from the
   previous occurrence. A salary from 31/01/2026 falls on 31/01, 28/02 (`shiftedToMonthEnd`), 31/03,
   30/04 (`shiftedToMonthEnd`), and on 29/02 in 2028. A yearly entry from 29/02/2028 falls on
   28/02/2029 (`shiftedToMonthEnd`) and on 29/02/2032 again.
4. **Each occurrence belongs to the month containing its date.** Rule 3 never moves a date across a
   month boundary, so no month gains or loses an occurrence by it.
5. **The window is closed: `from` and `to` are both included.** Dates carry no time, so `2026-01-01..
   2026-03-31` and `2026-04-01..2026-06-30` share no day and leave none out; every occurrence in the
   half-year is in exactly one of the two. A monthly report asks for the 1st to the last day of the month.

### Time zone

None. `from`, `to`, `effectiveDate`, `endDate` and `occurrenceDate` are all calendar dates with no
time-of-day and no offset, and the expansion never consults the server clock or "today". The answer is
the same in whatever zone the server runs and at whatever moment it is asked. The dates are the
user's calendar dates, which the product takes to be `Asia/Ho_Chi_Minh` days; a client deciding which
window is "this month" uses that zone, as the API does nowhere.

### Validation

Every rejection is `validation-failed` with the problems collected in `errors`; the value sent is never
echoed.

| Input | `errors` entry |
|---|---|
| `from` or `to` missing or blank | `{field, "must be present"}` |
| Not `YYYY-MM-DD` with a four-digit year, or not a real date (`2026-02-29`, `2026-1-5`, a date-time, a second value of the same parameter) | `{field, "must be a calendar date in the form YYYY-MM-DD"}` |
| `to` before `from` | `{to, "must not be before from"}` |
| `to` on or after `from` plus 24 months | `{to, "must be less than 24 months after from"}` |

Order and length are only judged when both dates parse. The limit allows `2026-01-01..2027-12-31` and
refuses `2026-01-01..2028-01-01`; it follows the longest horizon in the accepted design (24 monthly
occurrences). The known consumers ask for one month (#77) and three (#80).

The parameters are parsed by the slice rather than bound as dates by Spring, because Spring answers a
missing or unparseable parameter with `malformed-request` and no field name. The contract still
publishes both as required `format: date` strings.

### Not here

No converted VND amount and no totals: those are the monthly report's, described next. No forecast (#80). No editing of a single occurrence and no
split of a series: those are open questions for the feature contract #20. No preview of an unsaved
rule: the endpoint expands stored entries only. A liability's own repayment schedule is not expanded
here.

### Verified by hand, not by the suite

The route and the expansion shipped on Product Owner direction with no automated test. The scenarios,
written before the code, are in
`plans/261114-1843-GH-74-recurring-schedule-expansion/phase-01-test-scenarios.md`; the run is recorded in
`plans/reports/manual-verification-261114-1843-GH-74-recurring-schedule-expansion.md` and is reproduced by
`docs/manual-test-guide-cash-flow-occurrences.md`.

## Cash-flow monthly report — implemented

A read-only, derived resource (issue #77). One route, under `bearerAuth`, owner-scoped by the token. It
sums one calendar month of the viewer's cash flow from the occurrences described above. Nothing is
stored and there is no migration: declaring a rate or editing an entry changes the next report.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/cash-flow-reports/monthly` | `month`, required, `YYYY-MM` | 200, the report; an empty month is the same structure with `0.00` and empty arrays, never a 404 |

The month is a query parameter, like `from` and `to` above, so a malformed month is a
`validation-failed` naming `month` rather than an unnamed 404. `/monthly` leaves room for another report
under the same collection.

### The lines and the formulas

The report expands the month through the same service as `GET /api/v1/cash-flow-occurrences` with
`from` the 1st and `to` the last day, so the two routes always agree about which occurrences fall in a
month. Each occurrence becomes one entry of `occurrences`, in the same order (date, then
`sourceEntryId`), carrying `sourceEntryId`, `occurrenceDate`, `sequence`, `shiftedToMonthEnd`,
`entryType`, `category`, `recurrence`, `linkedAssetId`, `notes`, `originalAmount`, `originalCurrency`
and `amount` in VND. **Every other number in the response is a sum over those lines**, so a client can
add them up and arrive at each figure:

```text
totals.income   = Σ amount of INCOME lines            (lines with a null amount add nothing)
totals.expense  = Σ amount of EXPENSE lines
totals.net      = totals.income − totals.expense       (no other adjustment)
composition row = Σ amount and count of the lines of one category, one row per category present
passiveIncome.total        = Σ byAsset[].amount = Σ amount of INCOME lines with a linkedAssetId
passiveIncome.unassigned   = INCOME lines in RENTAL_INCOME, DIVIDEND, DEPOSIT_INTEREST or
                             BOND_OR_FUND_INCOME with no linkedAssetId; not counted in total
```

Composition rows are sorted by amount, largest first, then by category name; asset rows by amount, then
`assetId`. The server does not fold small categories into an "other" row: that threshold is a display
choice of the client.

**Passive income is decided by the asset link alone**, as the accepted design for issue #75 states; the
server never infers it from a category. The unassigned group exists so a deposit interest the user
forgot to link is visible instead of silently counted as active income. The asset is published as
`assetId` only; its name is read from `GET /api/v1/assets`.

### Shares

`sharePercent` is percent of its type's total at one decimal, **apportioned by largest remainder** so the
rows of one composition sum to exactly `100.0`: each row first gets `floor(amount × 1000 / total)` tenths,
and the tenths still missing from 1000 go one each to the rows with the largest remainder, ties to the
earlier row. Rounding each row on its own would let September 2026's expense column add up to `100.1`;
apportioned, `HEALTHCARE` reads `5.0` rather than `5.1`. `sharePercentOfIncome` on passive income and on
each asset is a percent of total income, rounded half-up on its own, and is not forced to sum to
anything. A share with a zero denominator is `null`, never `0`.

### Currency conversion

The report is in VND. A USD line is converted with the rate the user has declared in
`GET /api/v1/settings/exchange-rate`, read by the slice with a native query on `wealth.user_settings`,
through `ConversionTrace`: `originalAmount × usdToVndRate`, rounded half-up **once per occurrence** to whole
dong and written at two decimals. Totals add the rounded lines, so they reconcile with what each line
shows. `exchangeRate{usdToVndRate, effectiveDate}` returns the rate and date applied, as the backbone
requires a conversion to retain them. The rate is the one currently declared; settings keep no history,
so a past month is converted at today's declaration.

**Without a declared rate** the report is still a 200. A USD line keeps `originalAmount`, its `amount` is
`null` and it is left out of every sum; `exchangeRate` is `null`, `complete` is `false`, `unconverted`
gives the number of such lines and their income and expense in USD, and each composition, asset or
unassigned row holding one has `partial: true`, with a zero amount when every line of the row is
unconverted. A missing rate is never counted as zero dong.

### Validation

| Input | `errors` entry |
|---|---|
| `month` missing or blank | `{month, "must be present"}` |
| Not four digits, a hyphen and two digits, or not a month (`2026-9`, `2026-13`, `2026-00`, `09/2026`, `2026-09-01`, a second `month`) | `{month, "must be a calendar month in the form YYYY-MM"}` |

The value sent is never echoed. A past, current or future month is accepted alike; nothing is compared
with today.

### Not here

No export, no multi-month comparison in one request (the client asks once per month), no historical
exchange rate. The forecast (#80) and the financial-health indicators (#83) are routes of their own; the
indicators read this report for the same month (see *Financial-health indicators and insights*).

### Verified by hand, not by the suite

The route shipped on Product Owner direction with no automated test. The scenarios, written before the
code, are in `plans/261122-1538-GH-77-monthly-cash-flow-reports/phase-01-test-scenarios.md`; the run,
including a `jq` reconciliation of every total against the lines of the same body, is recorded in
`plans/reports/manual-verification-261122-1538-GH-77-monthly-cash-flow-reports.md` and is reproduced by
`docs/manual-test-guide-cash-flow-reports.md`.

## Cash-flow forecast — implemented

A read-only, derived resource (issue #80). One route, under `bearerAuth`, owner-scoped by the token,
with no path variable. It projects the viewer's cash over three whole calendar months from the records
they can see. Nothing is stored and there is no migration: the forecast is computed on every read, so
editing or deleting a source changes it on the next request.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/cash-flow-forecast` | `from`, optional, `YYYY-MM` | 200, one forecast object; always three months, possibly with no items |

### Horizon

- Three whole calendar months: the 1st of `from` to the last day of `from` + 2 months, both included.
- Without `from`, the first month is the month after today, today being read in `Asia/Ho_Chi_Minh`. That
  is the only place the clock is consulted; `assumptions.asOfDate` reports the day used.
- `from` may not be the current month or earlier, because the opening balance is today's recorded cash
  and already reflects this month's payments. It may be at most 12 months after the current month.
- The days from tomorrow to the day before the horizon are **not projected**. They are named in
  `assumptions.notProjected` (`null` when there are none) instead of being folded into the opening
  balance.

### Sources

Only records the viewer can see contribute, and nothing else is added: no growth, inflation or average.

| Source | Contributes | Read through |
|---|---|---|
| Cash-flow entry, one-time or recurring | each occurrence in the horizon, with the rules of [Cash-flow occurrences](#cash-flow-occurrences--implemented) | `CashFlowOccurrenceService`, unchanged |
| Liability with `recurringPaymentAmount`, `recurringPaymentFrequency` and `nextPaymentDate` | payment *n* on `nextPaymentDate` + *n* × 1, 3, 6 or 12 months, *n* ≥ 0, never after `maturityDate`; a missing day moves back to the month's last day, as for entries | native SQL on `wealth.liabilities` |
| Asset in category `CASH` or `BANK_ACCOUNT` | its `currentValue`, as the opening balance, whatever its `liquidity` | native SQL on `wealth.assets` |
| Declared USD/VND rate | the conversion of every USD amount | native SQL on `wealth.user_settings` |

A `nextPaymentDate` in the past is still the anchor; payments it produces before the horizon are not
added. A term deposit, a fund or a listed security does not enter the opening balance even when marked
`HIGH`, because it is not what next month's payments are made from.

**De-duplication.** A liability with at least one *recurring* cash-flow entry linked to it
(`linkedLiabilityId`) that overlaps the horizon is counted through those entries only. Its own schedule
is listed in `excludedSources` as `COVERED_BY_LINKED_ENTRIES` with the entries in `linkedEntryIds`, so
both sides of the overlap stay visible. Deleting the last such entry brings the schedule back.

### Amounts and conversion

- Every amount is converted to VND one source amount at a time: VND as is, USD × the declared rate
  through `ConversionTrace`, then rounded to whole đồng (`HALF_UP`, `Currency.VND`). Totals are sums of
  those rounded numbers, so a month's `items` add up to its `income` and `expense` exactly.
- VND amounts are written with two decimals, like every catalog amount (`45000000.00`). Each item and
  opening source also carries its original `amount` and `currency`.
- **No declared rate.** A USD occurrence, liability payment or account is not converted and not counted.
  It is listed with `EXCHANGE_RATE_MISSING`; the months it would have contributed to are `partial`. The
  request still succeeds, and `assumptions.exchangeRate` is `null`.

### Balances and the minimum

```text
opening_balance          = sum(cash and bank accounts, in VND), applied at the start of the horizon's first day
month.openingBalance     = previous month's closingBalance (the first month: opening_balance)
month.net                = month.income - month.expense
month.closingBalance     = month.openingBalance + month.net
lowest position          = min(opening point, balance at the end of every day an amount lands)
referenceThreshold       = (sum of the three months' expense) / 3, two decimals, HALF_UP
```

Amounts landing on the same day are netted: the forecast has no time of day to order them by. On a tie
the earliest date wins. `month.lowestBalance` and `lowestBalanceDate` apply the same rule within the
month, starting from its opening balance. `minimumBalance.status` is `INSUFFICIENT_DATA` when no cash or
bank account was counted, else `NEGATIVE` below zero, `THIN` below `referenceThreshold`, `ADEQUATE`
otherwise. The threshold is the design's "one month of projected expense"; whether a user may set their
own is an open question for the feature contract.

### Fields

| Field | Meaning |
|---|---|
| `horizon` | `from`, `to` and the three `months` as `YYYY-MM` |
| `openingBalance` | `amount`, `appliedOn` and `sources[]` (`sourceType: ASSET`, `sourceId`, `category`, `valuationDate`, `amount`, `currency`, `amountVnd`) |
| `months[]` | `month`, `income`, `expense`, `net`, `openingBalance`, `closingBalance`, `lowestBalance`, `lowestBalanceDate`, `partial`, `items[]`, `days[]` |
| `days[]` | every day of the month an amount lands, in date order: `date`, `net` (that day's income minus expense, netted) and `closingBalance` (the balance at the end of that day). The balance path a client draws is `openingBalance.amount` followed by these days; the client never re-adds `items[]` to get it |
| `items[]` | `date`, `direction` (`INCOME`, `EXPENSE`), `sourceType` (`CASH_FLOW_ENTRY`, `LIABILITY`), `sourceId`, `category`, `amount`, `currency`, `amountVnd`, `cadence` (`null` for a one-time entry), `sequence`, `shiftedToMonthEnd` |
| `minimumBalance` | `date`, `month`, `amount`, `negative`, `referenceThreshold`, `status` |
| `excludedSources[]` | `sourceType` (`CASH_FLOW_ENTRY`, `LIABILITY`, `ASSET`), `sourceId`, `reason`, `affectedMonths`, `linkedEntryIds` |
| `partial` | any month partial, or a cash or bank account left out of the opening balance |
| `assumptions` | `asOfDate`, `timeZone`, `currency` (`VND`), `exchangeRate` (`usdToVndRate`, `effectiveDate`, or `null`), `openingBalanceCategories`, `notProjected` |

Every `sourceId` is read back by `GET /api/v1/cash-flow-entries/{id}`, `/liabilities/{id}` or
`/assets/{id}`. A liability item's `sequence` counts from `nextPaymentDate`; an entry item's from its
`effectiveDate`.

| `reason` | When |
|---|---|
| `NO_OCCURRENCE_IN_HORIZON` | a recurring entry overlapping the horizon with no date in it (a yearly premium due later) |
| `NO_PAYMENT_SCHEDULE` | a liability without a payment amount and frequency; if its `maturityDate` is in the horizon, that month is `partial` and named in `affectedMonths` |
| `NO_NEXT_PAYMENT_DATE` | a liability with an amount and frequency but no date to count from; partial as above |
| `NO_PAYMENT_IN_HORIZON` | a liability whose schedule has no payment in the horizon |
| `COVERED_BY_LINKED_ENTRIES` | see de-duplication |
| `EXCHANGE_RATE_MISSING` | a USD source while no rate is declared |

A past one-time entry and a recurring entry that ended before the horizon are not listed: they could not
have contributed.

### Order and determinism

Items by `date`, then `CASH_FLOW_ENTRY` before `LIABILITY`, then `sourceId` as text. Exclusions by
`sourceType` in the order above, then `sourceId`; opening sources by `sourceId`. The same records, day
and `from` give the same bytes.

### Validation

`validation-failed` with one `errors` entry for `from`; the value sent is never echoed.

| Input | `message` |
|---|---|
| present but not `YYYY-MM` with a four-digit year and a real month, or blank | `must be a calendar month in the form YYYY-MM` (the report's sentence; `must be a month in the form YYYY-MM` before issue #98) |
| the current month or earlier | `must not be before the month after today` |
| more than 12 months after the current month | `must be at most 12 months after the current month` |

### Not here

The difference between a covered liability's schedule and its linked entries, as a number; a stale-rate
judgement by the rate's age; a user-set threshold; projecting the days before the horizon; any horizon
other than three months. The financial-health indicators (#83) read this forecast's `minimumBalance` and
band it against their own reference, a month of recurring essential expense, not against
`minimumBalance.referenceThreshold` (see *Financial-health indicators and insights*).

### Verified by hand, not by the suite

Shipped on Product Owner direction with no automated test. The scenarios, written before the code, are
in `plans/261122-1544-GH-80-three-month-forecast/phase-01-test-scenarios.md`; the run is recorded in
`plans/reports/manual-verification-261122-1544-GH-80-three-month-forecast.md` and is reproduced by
`docs/manual-test-guide-cash-flow-forecast.md`.

## Financial goals — implemented

A domain resource. Five routes under `/api/v1/goals` and one read-only route for the
templates, all under `bearerAuth`, all owner-scoped by the token.

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/goals` | — | 200, the viewer's goals as an array, nearest `targetDate` first and then by name |
| `POST /api/v1/goals` | the four required fields, plus any of the three optional ones | 201, the goal, with `Location` |
| `GET /api/v1/goals/{goalId}` | — | 200, the goal |
| `PUT /api/v1/goals/{goalId}` | the same seven fields | 200, the goal as it now stands |
| `DELETE /api/v1/goals/{goalId}` | — | 204 |
| `GET /api/v1/goal-templates` | — | 200, the seven templates with their suggested defaults |

### One model, seven templates

`EMERGENCY_FUND`, `HOME_PURCHASE`, `EDUCATION`, `RETIREMENT`, `NET_WORTH_GROWTH`, `DEBT_REDUCTION`,
`OTHER_GOAL`. The same seven are a check constraint in `V9__goals.sql`.

A template is nothing but a value of `type` plus the defaults the accepted design for issue #84
suggests for a new goal of that type. There is no template table and no per-template field. The
defaults are published so the client does not hard-code product numbers:

```json
{"type":"EMERGENCY_FUND","defaultExpectedAnnualReturnPercent":3.00,"defaultHorizonMonths":18,"amountPrefill":"TARGET_FROM_SIX_MONTHS_OF_EXPENSES"}
```

`amountPrefill` is one of `NONE`, `TARGET_FROM_SIX_MONTHS_OF_EXPENSES`,
`ALLOCATED_FROM_CURRENT_NET_WORTH`, `TARGET_FROM_TOTAL_LIABILITIES`. It **names** the figure the form
should suggest and from what; it never carries the figure. The goals slice may not read the cash-flow,
asset or liability slices, and the client already holds those numbers. The horizon is in months from
today, for the client to turn into a `targetDate`. Every default is a suggestion the user may change.
No Vietnamese label is published; the client maps each constant to the accepted design's copy.

### Fields

| | |
|---|---|
| Required | `name` (≤120 chars), `type`, `targetAmount`, `targetDate` |
| Optional | `currentAllocatedAmount`, `plannedMonthlyContribution`, `expectedAnnualReturnPercent` |
| Read-only | `currency`, always `VND`; `createdAt`, `updatedAt` |
| Exact decimals | the three amounts are `NUMERIC(19, 2)`; the return is `NUMERIC(5, 2)`. The `@Digits` bounds in `GoalRequest` mirror those columns, so an over-precise value is a named `validation-failed` rather than a 500 from PostgreSQL |

Validation, each refused as `validation-failed` with the field named:

- `targetAmount` must be greater than zero.
- `currentAllocatedAmount` must not be negative and **must not exceed `targetAmount`**, the accepted
  design's rule. Equal to the target is accepted. **Omitted, it is stored as `0.00`**, not `null`: a goal
  nothing has been set aside for has zero allocated, and the column is `NOT NULL` so issue #89's
  completion percentage never meets a null.
- `plannedMonthlyContribution` must not be negative. Omitted, it is `null`, and that is deliberately
  **not** the same as `0.00`: the accepted design renders a goal with no stated contribution as "status
  unavailable" and a goal with a stated contribution of zero as a goal that is behind.
- `expectedAnnualReturnPercent` is a percent from `0.00` to `30.00`, the design's bound, with at most two
  decimals. Omitted, it is `null`. It is the user's own assumption and is published as such; nothing in
  the API treats it as a forecast.
- `targetDate` must be **after today** — strictly, as the design says "sau ngày tham chiếu" — judged in
  `Asia/Ho_Chi_Minh` like every other user-entered date. On `PUT`, the rule applies only to a date that
  **differs from the stored one**. Keeping the stored date is always allowed, so a goal whose date has
  passed can still be edited; the issue ticket's "not in the past" wording was resolved towards the
  design's stricter form.
- A `name` that is blank once every Unicode space separator is removed, or that contains `\u0000`, is
  refused exactly as the asset catalog refuses it.

### Everything is editable, the type included

`PUT` replaces all seven fields. Unlike an asset's category, a goal's `type` **can be changed**: no
stored field depends on which template was chosen, so freezing it would protect nothing and would force
a user who picked the wrong template to delete and start over. If the Product Owner wants it frozen,
that is one line in `GoalRequest` and one in `Goal`.

`PUT` is a replacement, not a patch. An optional field omitted from the body is cleared — the allocated
amount to `0.00`, the other two to `null`. A `currency` or any computed member sent anyway is an unknown
property Jackson drops; the response still says `"currency":"VND"`.

### No projection, no conversion

The response carries what the user entered and nothing derived from it. Completion percentage,
remaining amount, remaining months, required monthly contribution and the status are a separate
read-only resource, [Goal projection](#goal-projection--implemented), so a goal stays the user's inputs
and a projection stays a figure of the day it is read. Every amount is VND; there is no exchange rate
anywhere in this resource.

### Errors specific to this resource

- An unrecognised `type`, or a date that is not `YYYY-MM-DD` (see
  [Validation hardening](#validation-hardening--implemented)), is **`malformed-request`, not
  `validation-failed`**, with no `errors` array. Jackson cannot construct the request record at all.
- Another user's goal identifier answers `not-found`, for reads and writes, with a body that differs from
  a genuinely missing identifier's only in `instance` and `correlationId`.
- A second `DELETE` answers `not-found`. Overlapping deletes give one `204` and `not-found` to the rest,
  never a 500; the slice flushes inside the transaction as the asset slice does.
- There is no row version and no edit-conflict detection; two overlapping `PUT`s both succeed and the
  last writer wins.
- `GET` on the collection takes the optional search, filter and sort parameters described in
  [Search & basic filters](#search--basic-filters--implemented). There is no pagination.

### Verified by hand, not by the suite

No automated test exercises any of these six routes. The resource shipped on Product Owner direction
with scenario-first manual verification only:
[`docs/manual-test-guide-goals.md`](manual-test-guide-goals.md) is the reproducible procedure and
`plans/reports/manual-verification-261114-1740-GH-86-generic-financial-goals-templates.md` is what it
returned on the implementing run — 70 cases through HTTP and 11 straight into PostgreSQL.

One contract side effect worth knowing: springdoc derives `operationId` from the handler method name
and suffixes collisions in an order it does not document. Adding the goals controller, whose methods are
also `list`, `create`, `read`, `replace` and `delete`, shifted the suffixes of the asset, valuation and
cash-flow operations by one (`list_2` became `list_3`, `read_4` became `read_5`, and so on) in
`openapi.json`. No client generates code from the contract, so nothing consumes those identifiers; a
future generator should set explicit `operationId`s rather than rely on the derived ones.

## Goal projection — implemented

A derived, read-only resource beside the goals catalog (issue #89). Two routes under `bearerAuth`,
owner-scoped by the token. The design it implements is `docs/transparent-goal-projection-status-review.html`
(issue #87); this section is the method "documented alongside the implementation" that the MVP backbone
requires, and every response also states it in `method`.

| Route | Success |
|---|---|
| `GET /api/v1/goal-projections` | 200, one projection per goal of the viewer, in the goal list's default order (nearest `targetDate`, then name, then id); `[]` when none |
| `GET /api/v1/goal-projections/{goalId}` | 200, the projection of one goal |

Not under `/goals/{goalId}/...` on purpose: `/goals/projections` would share a path segment with
`/goals/{goalId}`, and the projection is owned by its own controller so the catalog's routes are
untouched. Computed on every read from the goal as stored now and today's date in `Asia/Ho_Chi_Minh`,
never stored and never cached: an edit through `PUT /goals/{goalId}` is visible in the next read, and the
same goal on the same day gives the same bytes. There is no `asOf` parameter, because the allocated
amount is today's figure and projecting it from another day would mix two moments.

### Method

```text
n                = calendar months from the month after asOfDate through the month of targetDate, both included
                   (contributions arrive at the end of each month; 22/11/2026 -> 31/12/2030 is n = 49)
r                = expectedAnnualReturnPercent / 100 / 12          (compounded monthly)
g                = (1 + r)^n
fromAllocated    = currentAllocatedAmount × g
fromContributions= plannedMonthlyContribution × (g − 1) / r        (r = 0: plannedMonthlyContribution × n)
total            = fromAllocated + fromContributions
gapToTarget      = total − targetAmount                            (positive: surplus; negative: shortfall)
required         = (targetAmount − currentAllocatedAmount × g) × r / (g − 1)
                                                                   (r = 0: (targetAmount − currentAllocatedAmount) / n)
                   0 when the goal is already funded or the result is not positive, else rounded UP to a whole 1,000 VND
coverage         = plannedMonthlyContribution / required × 100     (100 when required is 0)
status           = ON_TRACK  when planned × 100 ≥ onTrackMinCoveragePercent × required
                   AT_RISK   when planned × 100 ≥ atRiskMinCoveragePercent × required
                   BEHIND    otherwise
completion       = currentAllocatedAmount / targetAmount × 100, at most 100
remainingAmount  = max(targetAmount − currentAllocatedAmount, 0)
```

The status is judged against the **rounded-up** required contribution, as the accepted design's
fixture does, and compared exactly, before the published percentage is rounded.

### Thresholds

System reference thresholds, configured in one place and stated in every response's `assumptions`:

| Property | Default |
|---|---|
| `rikkaus.goals.projection.on-track-min-coverage-percent` | `100` |
| `rikkaus.goals.projection.at-risk-min-coverage-percent` | `80` |

The application refuses to start when either is missing, when at-risk is not greater than zero, or when
it is not below on-track; the failure names the property.

### Decimals and rounding

Every value is a `BigDecimal`; nothing passes through `double`. Intermediates carry 34 significant
digits (`MathContext.DECIMAL128`). `fromAllocated` and `fromContributions` are each rounded to whole
đồng by keeping the integer part and dropping the fraction (`RoundingMode.DOWN`; both are never
negative) **before** they are added, so `fromAllocated + fromContributions = total` and
`total − targetAmount = gapToTarget` hold exactly, and a client showing the parts in whole đồng shows
figures that add up to the total. For example `2734512345.50` and `1318637849.50` become `2734512345.00`
and `1318637849.00`, and `total` is `4053150194.00`. The four amounts keep the 2-decimal money scale on
the wire, so they always end in `.00`. `completionPercent` and `contributionCoveragePercent`
are rounded **down** to 2 decimals, so a goal is never shown further along than it is and a 99.996%
coverage reads `99.99` beside `AT_RISK`. `calculation.monthlyRatePercent` (6 decimals) and
`calculation.growthFactor` (10 decimals) are rounded half up for display only.

### When an output is unavailable

An output that cannot be derived is `null`, never `0`, and `unavailableReasons` names why. Zero is
always a computed answer: a stated contribution of zero, a required contribution of zero.

| `timeline` | When | Outputs |
|---|---|---|
| `ACTIVE` | `n ≥ 1` | all, subject to the inputs below |
| `DUE_THIS_MONTH` | `targetDate` is today or later this month, `n = 0` | `required`, `coverage`, `status`, `projectedAtTargetDate`, `calculation` are `null`; reason `NO_CONTRIBUTION_MONTH` |
| `EXPIRED` | `targetDate` is before today (judged by **day**, so 15/11 is expired on 22/11) | as above, plus `daysPastTargetDate`; reason `TARGET_DATE_PASSED`; `targetReached` tells "Đã đạt mục tiêu" from "Quá hạn" |

| Missing input on an `ACTIVE` goal | Reason | `null` |
|---|---|---|
| `plannedMonthlyContribution` | `PLANNED_MONTHLY_CONTRIBUTION_MISSING` | `coverage`, `status`, `projectedAtTargetDate` (`required` is still published) |
| `expectedAnnualReturnPercent` | `EXPECTED_ANNUAL_RETURN_MISSING` | `required` (unless the goal is already funded), `coverage`, `status`, `projectedAtTargetDate`, `calculation`; a missing return is never treated as 0% |

`completionPercent`, `remainingAmount` and `remainingMonths` are always published.

### Assumption ledger

`assumptions` is a fixed-order list of `{key, source, value}`; `value` is canonical text (a plain decimal,
an ISO date or month, an identifier) or `null` when the user did not state it or the factor is not
modelled.

| `source` | Keys |
|---|---|
| `USER_ENTERED` | `TARGET_AMOUNT`, `CURRENT_ALLOCATED_AMOUNT`, `TARGET_DATE`, `PLANNED_MONTHLY_CONTRIBUTION`, `EXPECTED_ANNUAL_RETURN_PERCENT` |
| `SYSTEM` | `AS_OF_DATE`, `TIME_ZONE` (`Asia/Ho_Chi_Minh`), `FIRST_CONTRIBUTION_MONTH` (`null` unless `ACTIVE`), `COMPOUNDING` (`MONTHLY`), `CONTRIBUTION_TIMING` (`END_OF_MONTH`), `REQUIRED_CONTRIBUTION_ROUNDING` (`UP_TO_1000_VND`), `ON_TRACK_MIN_COVERAGE_PERCENT`, `AT_RISK_MIN_COVERAGE_PERCENT` |
| `NOT_MODELLED` | `INFLATION`, `TAXES_AND_FEES`, `RETURN_VARIABILITY`, `CASH_FLOW_LINK` |

`disclaimer` states that the expected return is the user's assumption, not a guaranteed, promised or
predicted return. The client renders the accepted design's Vietnamese copy; no Vietnamese text is
published.

### Errors

`401`, `405`, `406` as everywhere. A goal identifier that is not a UUID is `malformed-request`. Another
user's goal and a missing one are both `not-found`, through `GoalService.read` and `OwnershipGuard`, and
differ only in `instance` and `correlationId`.

### Verified by hand, not by the suite

Shipped on Product Owner direction with no automated test. The scenarios, with expectations computed
before the code, are in `plans/261122-1842-GH-89-goal-projection-status/phase-01-test-scenarios.md`; the
run is recorded in `plans/reports/manual-verification-261123-1537-GH-89-goal-projection-status.md` and is
reproduced by [`docs/manual-test-guide-goal-projection.md`](manual-test-guide-goal-projection.md). The six
goals of the issue #87 fixture, with their target dates moved by the two months between the design's
reference day and the run, reproduce the design's required contributions and statuses exactly.

## Guided onboarding — implemented

A singleton resource, like the exchange-rate settings: no identifier in the path, owner taken from the
token. Two routes under `bearerAuth`.

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/onboarding` | — | 200, the checklist |
| `PATCH /api/v1/onboarding` | any of `currentStep`, `dashboardReviewed`, `status` | 200, the checklist after recording |

```json
{
  "status": "IN_PROGRESS",
  "currentStep": 4,
  "steps": [
    {"step": 1, "key": "EXCHANGE_RATE", "done": true},
    {"step": 2, "key": "CASH_AND_BANK_ACCOUNTS", "done": true},
    {"step": 3, "key": "MAJOR_ASSETS", "done": true},
    {"step": 4, "key": "LIABILITIES", "done": false},
    {"step": 5, "key": "RECURRING_CASH_FLOWS", "done": false},
    {"step": 6, "key": "DASHBOARD_REVIEW", "done": false},
    {"step": 7, "key": "FIRST_GOAL", "done": false}
  ],
  "dashboardReviewedAt": null,
  "completedAt": null,
  "dismissedAt": null
}
```

### Steps are read from the records, never stored

`steps` is always seven elements in the backbone's order. Each `done` is computed on every request
from the user's own rows, so it cannot disagree with them and deleting the last qualifying record makes
the step `false` again:

| Step | `key` | Done while |
|---|---|---|
| 1 | `EXCHANGE_RATE` | a USD/VND rate is declared. Reading `/settings/exchange-rate` creates a settings row with no rate; that is not a declaration |
| 2 | `CASH_AND_BANK_ACCOUNTS` | an asset of category `CASH` or `BANK_ACCOUNT` exists |
| 3 | `MAJOR_ASSETS` | an asset of any **other** category exists, `TERM_DEPOSIT` included |
| 4 | `LIABILITIES` | any liability exists |
| 5 | `RECURRING_CASH_FLOWS` | a cash-flow entry with `timing: RECURRING` exists, income or expense, ended or not |
| 6 | `DASHBOARD_REVIEW` | the client has recorded `dashboardReviewed: true`. No record proves it |
| 7 | `FIRST_GOAL` | any goal exists |

The slice reads those four slices' tables with one native `EXISTS` query, the same route `cashflow`
takes to check a linked asset, because the slice rule forbids importing them. The query selects no
value, so no amount, name or note ever enters the slice or the response. No Vietnamese label is
published; the client maps each `key` to the design's copy.

### What is stored

`wealth.onboarding_progress` holds one row per user and only what no record can tell: `current_step`
(1–7), `dashboard_reviewed_at`, `completed_at`, `dismissed_at`, and the row's own timestamps. There is no
`numeric` or `text` column. **`GET` never creates the row**; a user with none reads as step 1, in
progress, nothing reviewed — the same state a new row holds. The row is created by the first `PATCH`
that carries a member, with `INSERT ... ON CONFLICT DO NOTHING`, so simultaneous first writes all
succeed.

### Recording progress

Every member of the `PATCH` body is optional; absent or `null` leaves that fact unchanged, and `{}`
answers the checklist without writing anything.

- `currentStep`: the step the client is showing, an integer from 1 to 7. Outside the range is
  `validation-failed` naming `currentStep`. A fraction or a string (`2.5`, `"3"`) is
  `malformed-request`: Jackson would otherwise truncate `2.5` to 2, so this member alone accepts only a
  JSON integer. The server never advances it on its own; the client decides what to show next.
- `dashboardReviewed`: `true` records the first review and keeps its moment when sent again; `false`
  withdraws it.
- `status`: `COMPLETED`, `DISMISSED` or `IN_PROGRESS`. Read back from which timestamp is set, and the
  table refuses both at once, so completing clears a dismissal and the reverse. Repeating the current
  status keeps its moment. `IN_PROGRESS` clears both, which is how a dismissed onboarding is reopened.
  An unknown value is `malformed-request`.
- **Completion is not gated on the steps.** A user with no debt can never finish step 4, so the API
  accepts `COMPLETED` with steps still `false` and keeps reporting the records as they are. Which steps
  may be skipped is the accepted design's decision once issue #93 is approved.

There is no step-completion member and no owner member; a `userId` sent anyway is an unknown property
Jackson drops. No row version: two overlapping `PATCH`es both succeed and the last writer wins.

### Errors specific to this resource

- Only `GET` and `PATCH` are mapped: `PUT`, `POST` and `DELETE` answer `method-not-allowed`.
- A non-JSON body is `415`, truncated JSON `malformed-request`, an unsupported `Accept` `406`, all as
  `application/problem+json`.

### Verified by hand, not by the suite

No automated test exercises these two routes; the resource shipped on Product Owner direction with
scenario-first manual verification. [`docs/manual-test-guide-onboarding.md`](manual-test-guide-onboarding.md)
is the reproducible procedure and
`plans/reports/manual-verification-261114-1843-GH-95-onboarding-checklist.md` is what it returned — 60
cases through HTTP and PostgreSQL. Because the step query reads other slices' columns and category
values by name, a rename in one of those migrations is not a compile error: rerun the guide whenever
`user_settings`, `assets`, `liabilities`, `cash_flow_entries` or `goals` changes shape.

## In-product feedback — implemented

Two routes under `/api/v1/feedback`. A pilot user sends feedback from a screen of the app, and reads
back their own; nobody else's is ever returned. Issue #110 shipped it ahead of its design (#108), so the
shape below is the backend's reading of the MVP Backbone and the issue, recorded in
`plans/261114-1843-GH-110-feedback-observability/plan.md` with the questions it leaves for the Product
Owner.

| Route | Body | Answer |
|---|---|---|
| `GET /api/v1/feedback` | — | 200, the viewer's feedback as an array, newest first |
| `POST /api/v1/feedback` | `screen`, `message`, optional `category` | 201, the stored feedback, **no `Location`** |

There is no route that reads, edits or deletes one entry, and no administrative route. Because no
single-entry URI exists, the 201 carries the entry in its body and no `Location` header; `GET` or
`DELETE` on `/api/v1/feedback/{id}` is a plain `not-found`, and `PUT`, `PATCH` or `DELETE` on the
collection is `method-not-allowed`.

### Fields

| Field | Rule |
|---|---|
| `screen` | Required. A route-like code: lowercase ASCII letters and digits in segments joined by `-` or `/`, at most 64 characters — `dashboard`, `catalog/assets`, `goals/new`. Deliberately unable to hold spaces, diacritics, `.`, `?` or `=`, so it cannot carry a sentence, an amount such as `4.200.000.000` or a query string. |
| `message` | Required. Surrounding blank space is removed; blank in the Unicode sense (a lone `U+00A0` included) is refused; at most 2000 characters; `U+0000` is refused rather than becoming a 500. Stored as written. |
| `category` | Optional: `BUG`, `IDEA`, `QUESTION` or `OTHER`. Omitted means `null` — "the user did not say", not `OTHER`. |
| `id`, `createdAt` | Server-assigned, returned only. `createdAt` has microsecond precision, so the create response equals every later read. |

There is no author field in either direction: the author is the access token's user, and a `userId`,
`id` or `createdAt` sent in the body is ignored like any unknown member.

### Errors specific to this resource

- A missing or malformed `screen`, or a missing, blank or over-long `message`, is `validation-failed`
  with every problem in `errors` at once. A blank-to-a-reader message or one carrying `U+0000` is
  reported the same way, after the annotation checks pass.
- An unrecognised `category`, lowercase included, is `malformed-request` with no `errors` array.
- The message is the user's own words and may name an apartment or an amount. It is stored and shown
  back to its author; it is never written to an application log.

### Verified by hand, not by the suite

No automated test exercises these routes, on Product Owner direction.
[`docs/manual-test-guide-feedback-observability.md`](manual-test-guide-feedback-observability.md) is the
reproducible procedure, including the log checks, and
`plans/reports/manual-verification-261114-1843-GH-110-feedback-observability.md` is what it returned on
the implementing run. The handler methods are named `listFeedback` and `sendFeedback` rather than
`list` and `send`, so the derived `operationId`s of the other resources did not shift.

## Search & basic filters — implemented

The four catalog lists take optional query parameters: `GET /api/v1/assets`, `/liabilities`,
`/cash-flow-entries` and `/goals`. Without any of them each list returns exactly what it returned
before — the same array, byte for byte, in the same order. Issue #101 shipped this ahead of its design
(#99); the assumptions and the questions left for the Product Owner are in
`plans/261122-1538-GH-101-search-basic-filters/plan.md`.

| Route | Search `q` reads | Enum filters | Other | `sort` (default first) |
|---|---|---|---|---|
| `GET /api/v1/assets` | `name`, `symbol`, `institution`, `notes` | `category`, `currency`, `liquidity` | — | `-valuationDate`, `valuationDate`, `name`, `-name` |
| `GET /api/v1/liabilities` | `name`, `notes` | `category`, `currency` | — | `nextPaymentDate`, `-nextPaymentDate`, `name`, `-name` |
| `GET /api/v1/cash-flow-entries` | `notes` | `entryType`, `category`, `timing`, `recurrence`, `currency` | `effectiveFrom`, `effectiveTo` | `-effectiveDate`, `effectiveDate` |
| `GET /api/v1/goals` | `name` | `type` | — | `targetDate`, `-targetDate`, `name`, `-name` |

The response shape does not change: still the plain array of the resource, possibly empty, never a
404 and never an envelope. There is still no pagination.

### Matching

- `q` is a substring match that ignores letter case and **Vietnamese diacritics**: `thao dien`,
  `THẢO ĐIỀN` and `Thảo Điền` all find `Căn hộ Thảo Điền`, and `đ` matches `d`. Both sides are folded
  by PostgreSQL's core `translate` with a table of the Vietnamese alphabet, built once in
  `shared/search/SearchText`; no extension is needed. Text an input method stored decomposed (NFD)
  matches too, because the eight Vietnamese combining marks are removed. Diacritics of other
  languages (`ñ`, `ü`) are not folded.
- Surrounding spaces are ignored and an empty or blank `q` is no search, so a cleared search box shows
  the whole list. `%` and `_` are literal characters, not wildcards.
- The search text is always a bound parameter; it never appears in the SQL statement.
- A record whose searched columns are all empty is never matched by `q`, but is still kept by the enum
  filters.
- Assets also read `symbol` (issue #100), so a holding is found by its ticker: `fpt` finds
  `Cổ phiếu FPT`, and `hpg` finds `Cổ phiếu Hòa Phát`, whose name does not contain the ticker. An asset
  without a symbol is searched by its other three columns as before.

### Filters

- Several values: repeat the parameter (`category=CASH&category=BANK_ACCOUNT`) or separate with commas
  (`category=CASH,BANK_ACCOUNT`). Values of one parameter are alternatives; different parameters must
  all match.
- Values are the exact constant names the resource returns (`BANK_ACCOUNT`, not `bank_account`). An
  empty value (`category=`) is ignored, so a cleared chip does not have to be removed from the URL.
- The cash-flow filter is named `entryType`, the field it filters, not `type`. A category that does not
  belong to the requested type (`entryType=EXPENSE&category=SALARY`) is an empty result, not an error.
- `recurrence` keeps only recurring entries; a one-time entry has none.
- `effectiveFrom` and `effectiveTo` are `YYYY-MM-DD`, both included, either may be omitted. They filter
  the **stored** effective date — the start date of a recurring entry — not the dates it falls on. A
  monthly salary that began in January is not in a September range; which entries occur in a month is
  `GET /api/v1/cash-flow-occurrences`.
- Parameters the route does not know are ignored, as before (`?page=2` returns the whole list).

### Order

`sort` takes one key; a leading `-` is descending. Every order ends with the resource's default
tie-breaks and then the `id`, so two records equal on every sort column keep the same order on every
request. A liability without a next payment date is last in both date orders. There is no amount
order: the lists mix VND and USD and comparing the bare numbers would be wrong. Ordering by `name`
follows the database collation, which decides, for example, where `Đ` falls relative to `D`.

### Errors

Every rejected parameter is a `validation-failed` whose `errors` entry names the parameter; one
response reports every problem in the request, and no message repeats the value sent.

| Input | `field` | `message` |
|---|---|---|
| `q` longer than 120 characters (counted in characters, not bytes) | `q` | `must be at most 120 characters` |
| `q` containing `U+0000` (`%00`) | `q` | `must not contain a null character` |
| An unknown enum value, lowercase included | the parameter | `must be one of …`, listing every accepted value |
| A date that is not a calendar date in the form `YYYY-MM-DD` | `effectiveFrom` / `effectiveTo` | `must be a calendar date in the form YYYY-MM-DD` |
| `effectiveTo` before `effectiveFrom` | `effectiveTo` | `must not be before effectiveFrom` |
| An unknown `sort` key, or more than one | `sort` | `must be one of …`, listing the route's keys |

An unknown enum value is a `validation-failed` here, not the `malformed-request` an unknown enum in a
JSON body produces, because the parameters are read as text and checked by the slice rather than
converted by Spring.

### Ownership and indexes

Each slice builds its list in a repository fragment (`AssetSearch`, `LiabilitySearch`,
`CashFlowEntrySearch`, `GoalSearch`) whose owner is a required argument and the first predicate;
no filter can widen a list beyond the signed-in user's own records. There is no new migration: each
query starts from the existing `(user_id, …)` index, a pilot user has tens of rows, and a substring
match with a leading wildcard cannot use a B-tree index anyway (a trigram index would need the
`pg_trgm` extension).

### Verified by hand, not by the suite

No automated test exercises the parameters, on Product Owner direction.
[`docs/manual-test-guide-search-filters.md`](manual-test-guide-search-filters.md) is the reproducible
procedure and
`plans/reports/manual-verification-261122-1538-GH-101-search-basic-filters.md` is what it returned,
including the byte-for-byte comparison of the four parameterless lists against `main`.

## Wealth snapshot — implemented

A read-only, derived resource (issue #65) behind the dashboard of design #63. One route, under
`bearerAuth`, owner-scoped by the token, with no path variable and no parameter. It is computed on every
read from the viewer's assets, liabilities and declared rate; nothing is stored, there is no cache and
no migration, so recording a valuation, editing a liability or declaring a rate changes the next read.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/wealth-snapshot` | none | 200, one snapshot object; a user with no record gets the full structure with zeros and empty arrays, never 404 |

A singular noun like `/settings/exchange-rate`: each user has exactly one current picture of their
wealth. `dashboard` is left out of the path because the dashboard is the client's screen; insights
(#68) read the same resource without drawing it. The financial-health indicators (#83) do not read it:
they live in the `cashflow` slice and read assets and liabilities through its own native queries.

### The formulas

```text
asset.valueVnd           = value                       (VND)
                         = round_half_up(value * usdToVndRate, 0 decimals)   (USD, declared rate)
                         = null                        (USD, no rate declared)
total_assets_vnd         = sum(asset.valueVnd)         over every asset
liability.outstandingBalanceVnd
                         = outstandingBalance                                          (VND)
                         = round_half_up(outstandingBalance * liability.usdToVndRate, 0) (USD, its own rate)
                         = null                                  (USD liability with no rate of its own)
total_liabilities_vnd    = sum(liability.outstandingBalanceVnd)
net_worth_vnd            = total_assets_vnd - total_liabilities_vnd           (may be negative)
debt_to_asset_ratio      = total_liabilities_vnd / total_assets_vnd, six decimals, HALF_UP, a fraction
liquid_asset_value_vnd   = sum(asset.valueVnd) over assets whose liquidity is HIGH
last_data_update         = max(sourceDates[].date)
```

- An asset's value is the `current_value` of `wealth.assets`, the denormalised copy of its current
  valuation record (#59 keeps the two in step in one transaction), so it is the backbone's "latest asset
  valuation". The rate snapshot kept on a valuation record is not used: every USD asset is converted
  with the rate the user has declared now in settings, which `exchangeRate` returns with its effective
  date. A USD liability is converted at its own `usdToVndRate`, which its `liabilities` row returns with
  `rateEffectiveDate`; the settings rate never touches a liability. A due item converts at its
  liability's rate too. The `EXCHANGE_RATE` source date is listed only when the settings rate converted
  an asset.
- **Known gap (accepted 2026-11-29, Product Owner).** Only the wealth snapshot and its insights use the
  liability's own rate. The cash-flow forecast (`ForecastSourceReader`, `CashFlowForecastService`) and
  financial health (`FinancialHealthService`) still convert a USD liability's payments and maturity at
  the **settings** rate, and leave it out as unconvertible when no settings rate is declared. So a
  5.000 USD loan entered at 25.100 reads `125.500.000 ₫` in the snapshot and `125.100.000 ₫` in
  forecast and health when the settings rate is 25.020. The advisor report, which combines snapshot and
  health findings, can show both figures side by side. A follow-up Backend issue extends the
  per-liability rate to those two readers.
- Each line is converted on its own through `ConversionTrace` and rounded once to whole đồng; totals are
  sums of those rounded figures, so every total equals the sum of the lines the response carries. VND
  amounts are written with two decimals, like every catalog amount (`502000000.00`).
- `debtToAssetRatio` is a fraction: `0.127645` is 12.7645 %, which the design shows as `12,8%`. It is
  `null` when total assets are zero, so nothing is divided by zero.

### Partial state

Without a rate — no settings rate for a USD asset, no rate of its own for a USD liability — the line keeps its original `value` or `outstandingBalance` and
its VND figure is `null`. Every total that contains such a line — `kpis.totalAssets`,
`kpis.totalLiabilities`, `kpis.liquidAssets`, a category row, a liquidity row — is reported as

| Field | Meaning |
|---|---|
| `amountVnd` | the total, or `null` when `excludedRecordCount > 0` ("Không khả dụng") |
| `knownAmountVnd` | the sum of the lines that were converted, always a number |
| `recordCount` | every line in the set |
| `excludedRecordCount` | the lines left out for want of a rate |

`netWorth` and `debtToAssetRatio` are `null` when either total is, and `complete` is `false`. An
unavailable figure is never reported as `0.00`; a `0.00` is always a real sum. The request still
succeeds.

### Groupings and lists

- `assetsByCategory`: one row per category that has an asset, a zero-valued one included; largest
  `knownAmountVnd` first, then by category code. The server does not fold small categories into an
  "other" slice: four categories plus `Khác` is the client's display rule.
- `assetsByLiquidity`: one row per level that has an asset, in the fixed order `HIGH`, `MEDIUM`, `LOW`.
- The asset-versus-liability comparison bar reads `kpis.totalAssets` and `kpis.totalLiabilities`.
- `assets` and `liabilities`: every line, largest VND figure first with unconverted lines last, then by
  name under a Vietnamese collator (`java.text.Collator`, `vi-VN`), then by id. `Ô tô Kia Morning` sorts
  before `Vàng SJC` although a code-point comparison would put it after.
- `largestAssets.items`: the first five converted lines of `assets`, so the ranking and the list never
  disagree; `excludedRecordCount` counts the assets that could not be ranked.
- `upcomingLiabilityDues`: one item per `nextPaymentDate` (`PAYMENT`, amount = the recurring payment,
  `null` when none is stated) and per `maturityDate` (`MATURITY`, amount = the outstanding balance) on or
  before `windowEnd = asOfDate + 30 days`. A date already past is kept and marked `overdue`. Ordered by
  date, `PAYMENT` before `MATURITY`, then Vietnamese name, then liability id.
- `sourceDates`: an asset's `valuationDate`, the day in `Asia/Ho_Chi_Minh` a liability was last saved
  (`updatedOn`), and the rate's `effectiveDate` only when the rate converted at least one line. Newest
  first; on one day `ASSET`, `LIABILITY`, `EXCHANGE_RATE`, then name and id. `kpis.lastDataUpdate` is
  the first of them, `null` when there is none.

### Time and determinism

Today is read once, in `Asia/Ho_Chi_Minh`, and returned as `asOfDate`; only the due-date window and the
`overdue` flag depend on it. Two reads on the same day over the same records return the same bytes.

### Errors

No token, an expired one or one signed with another key: `401 unauthorized`. Another method: `405`.
An `Accept` that is not JSON: `406`. There is no input, hence no `400`. A `userId` query parameter is
ignored: the owner comes from the token only.

### Not here

Insight rules and thresholds (#68), any stale-data flag or N-day rule, historical or per-valuation
rates, net-worth history over time, percentage shares (the client divides the amounts it is given),
export and caching.

### Verified by hand, not by the suite

Shipped on Product Owner direction with no automated test. The scenarios, written before the code, are
in `plans/261122-1842-GH-65-wealth-snapshot-dashboard/phase-01-test-scenarios.md`; the run is recorded in
`plans/reports/manual-verification-261123-1537-GH-65-wealth-snapshot-dashboard.md` and is reproduced by
`docs/manual-test-guide-wealth-snapshot.md`.

## Deletion impact and linked-record confirmation — implemented

Issue #104. Two promises from the feature contract: *nothing is deleted by accident*, and *what a delete
does to linked records is said out loud*. Every deletable catalog record has a read-only preview, and the
two whose deletion changes other records refuse to do it until the client confirms.

### The preview

| Route | What it can report |
|---|---|
| `GET /api/v1/assets/{assetId}/deletion-impact` | Valuation records removed with the asset (counted); liabilities losing it as collateral; cash-flow entries losing `linkedAssetId` (listed) |
| `GET /api/v1/liabilities/{liabilityId}/deletion-impact` | Cash-flow entries losing `linkedLiabilityId` (listed). The pledged asset is never affected |
| `GET /api/v1/cash-flow-entries/{entryId}/deletion-impact` | Nothing stored; names the computed views that stop including the entry |
| `GET /api/v1/goals/{goalId}/deletion-impact` | Nothing: no record refers to a goal |

Every answer is computed from the database at the moment of the request, from the foreign keys that
exist (`asset_valuations` `ON DELETE CASCADE`; `liabilities.collateral_asset_id`,
`cash_flow_entries.linked_asset_id` and `linked_liability_id` `ON DELETE SET NULL`). It changes nothing.
Ownership is the record's own: another user's identifier, or one that exists nowhere, is the same
`not-found` the record's `GET` returns, so the preview never tells a caller whether someone else's
record has links.

A body for `Căn hộ Thảo Điền` pledged for `Vay mua nhà Vietcombank`, with three valuations and two
cash-flow entries linked to it (identifiers shortened):

```json
{
  "recordType": "ASSET",
  "recordId": "…",
  "confirmationRequired": true,
  "linkedEffects": [
    { "recordType": "ASSET_VALUATION", "effect": "DELETED", "field": null, "count": 3, "records": [] },
    { "recordType": "LIABILITY", "effect": "UNLINKED", "field": "collateralAssetId", "count": 1,
      "records": [ { "id": "…", "label": "Vay mua nhà Vietcombank", "category": "BANK_LOAN" } ] },
    { "recordType": "CASH_FLOW_ENTRY", "effect": "UNLINKED", "field": "linkedAssetId", "count": 2,
      "records": [
        { "id": "…", "label": "Cho thuê căn hộ Thảo Điền", "category": "RENTAL_INCOME" },
        { "id": "…", "label": "Phí quản lý căn hộ Thảo Điền", "category": "HOUSING" } ] }
  ],
  "derivedEffects": []
}
```

- `linkedEffects` has an entry only for a kind with at least one affected record, in the order above.
  `DELETED` mirrors `CASCADE` and lists nothing; `UNLINKED` mirrors `SET NULL`, names the response
  member that becomes `null` in `field`, and lists each record oldest first.
- `records[].label` is the user's own text: a liability's `name`, a cash-flow entry's `notes`, which is
  `null` for an entry saved without notes. `category` is the constant, for the client to translate. No
  amount or balance is included.
- `derivedEffects` is descriptive and never counted. A cash-flow entry always names
  `CASH_FLOW_OCCURRENCES`, `MONTHLY_CASH_FLOW_REPORTS` and `CASH_FLOW_FORECAST`, one-time or recurring;
  the other three record types name none. Deleting an asset or a liability still changes computed
  views — an unlinked rental entry drops out of the monthly report's `passiveIncome.byAsset`, a deleted
  cash account leaves the forecast's opening balance — but the preview does not enumerate that.

### The confirmation

`confirmationRequired` is `true` exactly when some `linkedEffects` entry is `UNLINKED`. The valuation
history alone never sets it: it belongs to the asset, every asset has at least the record it was created
with, and a rule that counted it would make every asset deletion a two-step one.

When it is `true`, `DELETE /api/v1/assets/{assetId}` and `DELETE /api/v1/liabilities/{liabilityId}`
answer **`409 linked-records`** and delete nothing, unless the request carries **`confirm=true`**:

```json
{
  "type": "urn:rikkaus:problem:linked-records",
  "title": "Linked records would change",
  "status": 409,
  "detail": "Deleting this record changes other records. Review the impact and repeat the request with confirm=true.",
  "instance": "/api/v1/assets/…",
  "correlationId": "…",
  "impact": { "recordType": "ASSET", "confirmationRequired": true, "…": "the preview body" }
}
```

- `impact` is computed inside the delete's own transaction, so a client that skipped the preview, or
  showed one that has since gone stale, still gets the current consequences.
- `confirm` is a query parameter. Absent or `false` is "not confirmed"; a value Spring cannot read as a
  boolean is `400 malformed-request`. A query parameter rather than a header because a custom header
  would have to join the CORS allow-list and costs a preflight, and because the request log never
  records a query string.
- A record with no `UNLINKED` effect deletes with `204` whether or not `confirm` is sent. The cash-flow
  and goal `DELETE`s declare no `confirm` and ignore it like any unknown parameter, so a client may send
  `confirm=true` on every confirmed delete.
- Another user's record is `not-found` before anything else is read: never `409`.
- The asset or liability row is locked before the impact is read. Overlapping deletes are serialised:
  one `204`, `not-found` for the rest, never a `500` — confirmed or not, the same answers the plain
  delete gave.

### Editing never unlinks behind the user's back

`PUT` stays a replacement on every resource. Sending `collateralAssetId` or `linkedAssetId` /
`linkedLiabilityId` again keeps the link; omitting it clears it, as each resource's section already
states. Editing an asset or liability never touches the records that refer to it.

### Verified by hand, not by the suite

No automated test exercises the preview or the guard, on Product Owner direction.
[`docs/manual-test-guide-safe-delete.md`](manual-test-guide-safe-delete.md) is the reproducible
procedure and `plans/reports/manual-verification-261122-1842-GH-104-safe-edit-delete.md` is what it
returned, including the `SET NULL` and `CASCADE` results read straight from PostgreSQL.

## Membership, admin portal and support access — implemented

Issue #202 (feature #200). Sign-in becomes invitation-only, every account gets a role, a status and a
plan, and an Admin works from a separate, hidden admin API. An Admin may view a consenting member's
data read-only, and the member sees every such session.

### Accounts

`AuthenticatedUserResponse` (the `user` of every session, and `GET /auth/session`) gains three fields:

```json
{ "id": "0f2c8d14-...", "email": "minh.anh@example.com", "displayName": "Nguyễn Minh Anh",
  "invitationAccepted": true, "plan": "FREE", "adminPortal": true }
```

- `plan` is `FREE` or `PAID`. There is no billing: a subscription is the plan plus the account status.
- `adminPortal` is **present only for an Admin** and omitted otherwise, so a member's payload says
  nothing about the portal.
- `invitationAccepted` is false until the member answers the welcome screen with
  `POST /api/v1/me/invitation-acceptance` `{ "supportAccessConsent": true|false }`. Until then every
  member route except `/api/v1/auth/*` and that one answers 403 `invitation-not-accepted`. A second
  acceptance is 409 `invitation-already-accepted`.

### Who may sign in

- A first sign-in needs a **verified** Google email with a `PENDING` invitation, matched
  case-insensitively, or an address on the bootstrap list. Anyone else gets 403 `invitation-required`
  and no account is created. The invitation's plan becomes the account's plan.
- A `SUSPENDED` account gets 403 `account-suspended` at sign-in. Suspending also revokes its refresh
  tokens, so renewal is 401, and its unexpired access token stops working on the next request.
- **Bootstrap Admins.** `RIKKAUS_BOOTSTRAP_ADMIN_EMAILS` (property
  `rikkaus.membership.bootstrap-admin-emails`) lists addresses, comma-separated and case-insensitive,
  that become `ADMIN` when they sign in with a verified email. It only promotes: removing an address
  never demotes, and an empty value promotes nobody. Each promotion writes a `BOOTSTRAP_PROMOTION`
  audit row. Per-environment setup is in [`backend-deployment.md`](backend-deployment.md).
- Accounts created before this feature were migrated as `MEMBER`, `ACTIVE`, `FREE`, with the invitation
  counted as accepted when the account was created.

### The admin gate and the admin session

| Route | Token | Body | Success |
|---|---|---|---|
| `POST /api/v1/auth/admin/google` | none | `authorizationCode`, `codeVerifier`, `redirectUri` | 200 `AdminSessionResponse` |
| `POST /api/v1/auth/admin/logout` | admin | — | 204 |

- The client starts the Google flow with `prompt=login` and asks for `auth_time` through the `claims`
  parameter. The Google sign-in behind the code must be **at most 5 minutes old** (`auth_time`), or the
  answer is 401 `admin-reauthentication-required`.
- Google sends `auth_time` only to a published, verified OAuth app with "Session age claims" enabled. An
  environment whose app is still in Testing may set `RIKKAUS_ADMIN_REQUIRE_GOOGLE_AUTH_TIME=false`; the
  gate then judges a token without `auth_time` by its `iat` instead. The default is `true`, and
  Development is the only environment that sets it off.
- Anyone who is not an active Admin gets **404 `not-found`**, and the attempt is recorded as
  `ADMIN_SIGN_IN_REFUSED`.
- The admin token is a separate JWT with `aud: admin` and `auth_time`, valid for **15 minutes**, with no
  refresh token. It is refused (401) on every member route, and a member token is never accepted on the
  admin API. Role and status are re-read from the database on every admin request, so a demoted or
  suspended Admin loses the API on the very next request.
- Under the `local` profile only, `POST /api/v1/auth/admin/dev-sign-in` `{ "email": ... }` opens an admin
  session for a development account without Google. It is not in the published contract.

### The admin API is hidden

Everything under `/api/v1/admin/**` answers **exactly like a path that does not exist**:

- without a token, 401 `unauthorized`, the same body as any protected path;
- with a member token, an impersonation token, or an admin token of someone no longer an active Admin,
  404 `not-found` with the same members, `instance` included, as an unknown path;
- for a caller an unknown path answers otherwise, the same answer: 403 `invitation-not-accepted` before
  the welcome screen, 401 for a suspended account, 403 `impersonation-read-only` for a support session's
  write.

The prefix is matched on the decoded path, so `/api/v1/%61dmin/members` is hidden the same way.

Only the published contract reveals the routes; nothing a non-Admin can call does.

### Admin routes

| Route | Body | Success | Errors |
|---|---|---|---|
| `GET /admin/members?q=&status=&plan=&role=` | — | 200, array of `AdminMember`, newest `joinedAt` first | 400 `malformed-request` for an unknown enum value |
| `GET /admin/members/{memberId}` | — | 200 `AdminMember` | 404 |
| `PATCH /admin/members/{memberId}` | `{ status?, plan?, role? }` | 200 `AdminMember` | 409 `admin-self-change`, 409 `last-admin` |
| `GET /admin/invitations?status=` | — | 200, array of `Invitation`, newest first | — |
| `POST /admin/invitations` | `{ email, plan }` | 201 `Invitation` | 409 `invitation-exists`, 409 `member-exists`, 400 |
| `DELETE /admin/invitations/{invitationId}` | — | 204; revoking a revoked one is also 204 | 404, 409 `invitation-already-accepted` |
| `GET /admin/settings` | — | 200 `{ betaAllAccess, updatedAt }` | — |
| `PUT /admin/settings/beta-all-access` | `{ enabled }` | 200 settings | 400 |
| `GET /admin/audit-events?type=&memberId=&from=&to=&page=&size=` | — | 200 `AuditEventPage` | 400 `validation-failed` |
| `POST /admin/members/{memberId}/impersonation` | `{ reason }`, 5–500 characters | 201 `ImpersonationSessionResponse` | 409 `support-access-not-consented`, `member-suspended`, `admin-self-change` |

- `q` matches email or display name, case-insensitively.
- An Admin cannot suspend, demote or impersonate themselves (`admin-self-change`), but may change their
  own plan. The last active Admin cannot be suspended or demoted (`last-admin`); concurrent demotions
  are serialised on a lock over the active-Admin rows, so two Admins demoting each other leave one.
- Every change to status, plan, role, an invitation or a setting writes an audit row with `from` and `to`.

### The audit log is the one paged resource

Every other collection stays a plain, whole array (see
[Pilot list bounds](#lists-are-whole-ordered-and-unpaged)). The audit log grows with every request made
during a support session, so it is paged:

```json
{ "items": [ { "id": "...", "occurredAt": "2026-12-03T15:40:12Z", "type": "IMPERSONATION_REQUEST",
               "actor": { "id": "...", "displayName": "Trịnh Thiện" },
               "subject": { "id": "...", "displayName": "Nguyễn Minh Anh" },
               "impersonationSessionId": "...", "httpMethod": "GET",
               "pathTemplate": "/api/v1/assets", "outcomeStatus": 200, "detail": {} } ],
  "page": 0, "size": 50, "totalItems": 42, "totalPages": 1 }
```

`page` is zero-based (default 0); `size` defaults to 50 and allows 1–200. A negative page or a size out of
range is 400 `validation-failed` naming the field. Newest first; `memberId` matches the actor or the
subject; `from` is inclusive and `to` exclusive.

An audit row never holds a token, a request body, a query value, an impersonation reason or a financial
value. A request is recorded by its **route template**, such as `/api/v1/assets/{assetId}`.

### Read-only support sessions (impersonation)

- Needs the member's current consent, an `ACTIVE` member and a reason of 5–500 characters (counted as
  characters, so an emoji is one).
- The token is a member-audience JWT whose `sub` is the member and whose `act.sub` is the Admin
  (RFC 8693), with `imp` naming the session, valid for at most **30 minutes**. Every slice therefore
  reads the member's data unchanged.
- **Reads only.** Any method other than `GET` and `HEAD` is 403 `impersonation-read-only`, before any
  handler runs; the only exception is `POST /api/v1/me/impersonation/end`, which ends the session (204).
- **Every request is audited**, refused ones included, as `IMPERSONATION_REQUEST` with method, route
  template and status.
- The session ends, and its token stops working on the next request, when the Admin exits (`EXITED`),
  30 minutes pass (`EXPIRED`), the member withdraws consent (`CONSENT_WITHDRAWN`), or the member is
  suspended or the Admin who started it is demoted or suspended (`REVOKED`). Each end writes one `IMPERSONATION_ENDED` row. An expired session's token is
  refused at once; its record is closed as `EXPIRED` by a sweep that runs every minute.
- The token is refused on the admin API with the hidden 404.

### The member's view

| Route | Body | Success |
|---|---|---|
| `GET /api/v1/me/support-access` | — | 200 `{ consentGranted, consentRecordedAt, activeSession }` |
| `PUT /api/v1/me/support-access/consent` | `{ granted }` | 200, the same shape |
| `GET /api/v1/me/support-access/history` | — | 200, array of `SupportAccessEntry`, newest first |

`activeSession` is `{ sessionId, adminDisplayName, startedAt, expiresAt }` or null. A history entry shows the
Admin's name, the reason, start and end, the end cause and how many requests were made with the
support token, the exit request included. Consent is
append-only; the current answer is the latest one. Withdrawing ends a live session at once.

### Plans and the beta switch

`EntitlementService.require(memberId, feature)` gates a paid-only feature: a `FREE` member gets 403
`forbidden` unless the `beta_all_access` setting is on. It is **on** after the migration, so nothing
changes for members until an Admin turns it off. No route is paid-only yet.

### New problem types

| Type | Status |
|---|---|
| `invitation-required`, `account-suspended`, `invitation-not-accepted`, `impersonation-read-only` | 403 |
| `admin-reauthentication-required` | 401 |
| `invitation-already-accepted`, `invitation-exists`, `member-exists`, `admin-self-change`, `last-admin`, `support-access-not-consented`, `member-suspended` | 409 |

### Verified by hand, not by the suite

Steps and expected answers are in
[`manual-test-guide-membership-admin.md`](manual-test-guide-membership-admin.md).

## What is not here

Named explicitly, so nothing above is read as a guarantee it does not make.

- CI pipeline, coverage thresholds and formatting enforcement. JSON log encoding now exists outside
  the `local` profile (issue #110); log-based metrics, dashboards and alerting do not.
- Pagination beyond the admin audit log, rate limiting and idempotency keys. Every other list returns an unpaginated array;
  a pilot user's catalog is tens of rows, and committing the frontend to a page shape nobody has agreed
  is worse than returning all of them. The measured bounds are in *Pilot list bounds, error shape and
  local fixtures*.
- **Further domain resources.** Assets, liabilities, cash-flow entries, goals, onboarding, feedback,
  the wealth snapshot and its insights are described above, and the financial-health indicators and
  insights (#83) at the end of this document. The MVP backbone names no other resource.
- **Any calculation over the instrument fields.** The four fields are stored and returned; nothing
  accrues interest, projects a yield, computes a gain or loss, or derives a current value from a
  quantity and a unit price. A new unit price does not record a valuation either. Market-price
  integration is out of scope for MVP 1A altogether.
- **Editing or deleting a valuation.** The history is append-only by design and by trigger. A wrong
  record is corrected by a new one that points at it; there is no route and no table path that changes
  or removes a record while its asset exists.
- **A converted VND figure on a valuation record, and any freshness judgement about its rate.** The
  record publishes the value and the rate the user applied; the arithmetic and the staleness rule are
  the client's, per the accepted designs for issues #48 and #57.
- **Undo, soft delete and retention.** `DELETE` removes the row for good. Linked-record effects are
  previewed and confirmed (see *Deletion impact and linked-record confirmation*), but there is no
  undo, no trash, no retention window, no audit log and no bulk delete.
- **Edit conflicts.** No `ETag`, `If-Match` or row version: two edits of one record are last-write-wins.
  A pilot user edits from one device, and no accepted design asks for a conflict screen.
- **Goal projection beyond the backbone's method.** No inflation, tax, fee, return-range or Monte Carlo
  model, no link between a goal's contribution and recorded cash flow, no user-set status threshold,
  and no stored or historical projection. The Basic Advisor (#92) reads the projection's status as it
  is; see [Basic Advisor report](#basic-advisor-report--implemented).
- **Full-text search, saved filters and filters across domains.** The search above is a substring
  match per resource; there is no ranking, no stemming, no search that spans assets and liabilities
  in one request, and no stored filter. Goal status is not a filter because no status is stored.
- Account deletion, a second identity provider, household or shared access, and roles.
- **Exchange-rate history.** Declaring a rate overwrites the previous one. There is no change log, no
  history resource, no automatic or fetched rate, and no third currency.
- **One stale-rate rule, and only in the insights.** The exchange-rate setting and the valuation
  records report the declared date and the stored timestamp and make no freshness judgement of their
  own. The only rule that judges the rate's age is the `STALE_EXCHANGE_RATE` insight of
  `GET /api/v1/wealth-snapshot/insights`, judged against the configured
  `rikkaus.snapshot.insights.max-exchange-rate-age-days` (see *Wealth snapshot insights*).
- **Automated tests for the profile, exchange-rate, asset, valuation, cash-flow, occurrence, monthly
  report, forecast, wealth snapshot, snapshot insights, financial-health, goal, goal projection and
  onboarding routes, for the search and filter parameters and for deletion impact.** All of
  them shipped on Product Owner direction with manual verification only, recorded in
  `plans/reports/manual-verification-261101-1320-GH-50-profile-exchange-rate-settings.md`,
  `plans/reports/manual-verification-261103-2231-GH-53-asset-catalog-common-crud.md`,
  `plans/reports/manual-verification-261114-1716-GH-59-asset-valuation-history.md` and
  `plans/reports/manual-verification-261114-1735-GH-71-cash-flow-entry-catalog-crud.md`,
  `plans/reports/manual-verification-261114-1843-GH-74-recurring-schedule-expansion.md`,
  `plans/reports/manual-verification-261122-1538-GH-77-monthly-cash-flow-reports.md`,
  `plans/reports/manual-verification-261122-1544-GH-80-three-month-forecast.md`,
  `plans/reports/manual-verification-261123-1537-GH-65-wealth-snapshot-dashboard.md`,
  `plans/reports/manual-verification-261114-1740-GH-86-generic-financial-goals-templates.md`,
  `plans/reports/manual-verification-261123-1537-GH-89-goal-projection-status.md`,
  `plans/reports/manual-verification-261114-1843-GH-95-onboarding-checklist.md` and
  `plans/reports/manual-verification-261122-1538-GH-101-search-basic-filters.md` and
  `plans/reports/manual-verification-261122-1842-GH-104-safe-edit-delete.md` (deletion impact and the
  linked-record guard) and
  `plans/reports/manual-verification-261124-1003-GH-98-validation-hardening.md` (the negative-input
  matrix across every write route),
  `plans/reports/manual-verification-261124-1010-GH-68-snapshot-insights.md` and
  `plans/reports/manual-verification-261127-1241-GH-83-financial-health.md` (the five indicators and
  six rules). Every other route
  named in this document is covered by the suite. What the suite still enforces across all of them:
  `ApplicationContextIT` fails on a table no migration declares, `OpenApiContractIT` fails on a
  published path that is not declared or a declared one that is not published, and
  `ArchitectureRulesTest` fails on a controller binding an owner identifier from the request, on a
  monetary `double`, and on one feature slice reaching into another.
- **`/actuator/health` is absent from the published contract**, by design, because the contract is
  scoped to `/api/v1/**`. The endpoint works and is CORS-enabled; it simply is not described there.
- **Contract consumption is hand-written this iteration.** `apps/mobile` has no OpenAPI codegen
  dependency and no generate script, so this document and `openapi.json` are review and documentation
  artifacts, not a generation input. If codegen is wanted, it belongs to the frontend task's scope.

## Wealth snapshot insights — implemented

A read-only, derived resource (issue #68) behind the insight cards and details of design #66. One route,
under `bearerAuth`, owner-scoped by the token, with no path variable and no parameter. It reads the same
wealth snapshot as `GET /api/v1/wealth-snapshot` through `WealthSnapshotService`, so every total, every
USD conversion and every due date is the dashboard's own; nothing is stored, there is no cache and no
migration.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/wealth-snapshot/insights` | none | 200, always six insights in a fixed order; a user with no record gets six `UNAVAILABLE` insights, never 404 |

Package `snapshot/insights`, inside the `snapshot` slice the way `cashflow/reporting` sits inside
`cashflow`.

### The six rules

Each insight is `{ruleId, status, observed, threshold, evidence[], unavailableReason}`. `status` is
`ATTENTION` when `observed.value` compares with `threshold.value` as `threshold.comparison` says, `OK`
when it does not, `UNAVAILABLE` when nothing could be observed (`observed` is then `null` and
`unavailableReason` set). `ruleId` and every other constant are stable; no Vietnamese label is published.

| `ruleId` | `observed.value` | Comparison, property (initial value) | `evidence` |
|---|---|---|---|
| `CATEGORY_CONCENTRATION` | largest `assetsByCategory` amount / total assets, `FRACTION`; `subject` = the category | `GREATER_THAN` `max-category-share` (`0.5`) | the assets of that category |
| `DEBT_TO_ASSET_RATIO` | `kpis.debtToAssetRatio`, `FRACTION` | `GREATER_THAN` `max-debt-to-asset-ratio` (`0.4`) | every liability (`UPDATED_ON`, balance) |
| `LOW_LIQUIDITY_SHARE` | liquid assets (`liquidity = HIGH`, the snapshot's `kpis.liquidAssets`) / total assets, `FRACTION` (a real `0.000000` when none is HIGH) | `LESS_THAN` `min-liquid-share` (`0.2`) | the `HIGH` assets |
| `UPCOMING_LIABILITY_DUE` | days from `asOfDate` to the nearest next payment or maturity date, `DAYS`, negative when overdue; `date` = that date | `AT_MOST` `due-window-days` (`30`) | `ATTENTION`: every due date within the window (with `30`, exactly `upcomingLiabilityDues.items`); `OK`: the nearest one |
| `STALE_VALUATION` | age in days of the oldest asset `valuationDate`, `DAYS`; `date` = that date | `GREATER_THAN` `max-valuation-age-days` (`30`) | `ATTENTION`: every asset older than the threshold, oldest first; `OK`: the oldest asset |
| `STALE_EXCHANGE_RATE` | age in days of the declared rate's `effectiveDate`, `DAYS`; `date` = that date | `GREATER_THAN` `max-exchange-rate-age-days` (`5`) | the settings rate (`EXCHANGE_RATE`, `usdToVndRate`), then every USD asset it converts; USD liabilities are not listed, since each carries its own rate |

- A fraction carries `numeratorVnd` and `denominatorVnd`, the snapshot's own VND totals, so
  `7500000000.00 / 12002000000.00 = 0.624896` can be shown as the calculation.
- A value **equal** to its threshold is `OK`, matching the design's "Trên 50%", "Quá 30 ngày" and
  "Dưới 20%": a liquid share of exactly `0.200000` is not below the minimum.
- `LOW_LIQUIDITY_SHARE` reads the share that **can** be used at once, as design #66 does
  (`1.850.000.000 / 12.002.000.000 = 15,4% · Dưới 20%`: cash and bank plus term deposits the user marked
  `HIGH`). The rule id keeps its name: the insight is about liquidity being low. Before 29/11/2026 it
  measured the `LOW` share against a `0.6` maximum. A due date
  exactly `due-window-days` ahead is inside the window, as in the snapshot.
- Shares are rounded half up to six decimals and the status compares that rounded value, so a client can
  re-derive every status from the response alone.
- Evidence rows are `{sourceType, sourceId, name, category, liquidity, dateKind, date, ageDays,
  daysUntilDue, overdue, amount, currency, amountVnd, usdToVndRate}`. `sourceId` is what
  `GET /api/v1/assets/{id}` or `/liabilities/{id}` reads (null for the rate, which
  `GET /api/v1/settings/exchange-rate` reads); `dateKind` says which date the row carries
  (`VALUATION_DATE`, `UPDATED_ON`, `NEXT_PAYMENT_DATE`, `MATURITY_DATE`, `RATE_EFFECTIVE_DATE`), `ageDays`
  counts back from `asOfDate` and `daysUntilDue` forward to it. `usdToVndRate` is the settings rate on
  the `EXCHANGE_RATE` row and **the liability's own rate on every USD `LIABILITY` row** (balance and due
  rows alike), so `5000.00 USD → 127252500.00` is shown with the `25450.500000` it was converted at; it
  is `null` on asset rows and VND liabilities.

### When an insight is unavailable

Nothing that cannot be observed is reported as `0`. The reasons, checked in this order:

| `unavailableReason` | When | Rules | `evidence` |
|---|---|---|---|
| `NO_ASSETS` | the user has no asset | the three shares, `STALE_VALUATION` | empty |
| `MISSING_EXCHANGE_RATE` | a USD asset cannot be converted for want of a settings rate, or (debt ratio only) a USD liability has no rate of its own; or no settings rate is declared at all (`STALE_EXCHANGE_RATE`) | shares, debt ratio, rate | the USD records that need a rate, `amountVnd: null` (for the rate rule, USD assets only) |
| `ZERO_TOTAL_ASSETS` | every asset is valued at zero (only records stored before amounts had to be positive) | the three shares | the zero-valued assets |
| `NO_LIABILITIES` | the user has no liability | `UPCOMING_LIABILITY_DUE` | empty |
| `NO_DUE_DATES` | no liability states a next payment or maturity date | `UPCOMING_LIABILITY_DUE` | empty |

Without a settings rate and with a USD asset, the three share rules and the rate rule are `UNAVAILABLE` while
`UPCOMING_LIABILITY_DUE` and `STALE_VALUATION` are still judged; `complete` is `false`, as in the
snapshot. A user with only VND records and no debt gets a real `0.000000` debt ratio (`OK`).

### Thresholds

System reference thresholds, configured in one place (`application.yml`, `rikkaus.snapshot.insights`) and
returned in every response's `thresholds` block, so a result can be reproduced after a change. They are
the review-fixture values of design #66, not an approved business configuration.

| Property | Initial value | Valid |
|---|---|---|
| `max-category-share` | `0.5` | `(0, 1]`, at most 6 decimals |
| `max-debt-to-asset-ratio` | `0.4` | `> 0`, at most 6 decimals (debt may exceed assets) |
| `min-liquid-share` | `0.2` | `(0, 1]`, at most 6 decimals |
| `due-window-days` | `30` | `0..3650` |
| `max-valuation-age-days` | `30` | `0..3650` |
| `max-exchange-rate-age-days` | `5` | `0..3650` |

Each can be overridden per deployment by its relaxed-binding environment variable, for example
`RIKKAUS_SNAPSHOT_INSIGHTS_MAXCATEGORYSHARE=0.7`. The application refuses to start when one is missing or
outside its range, and the failure names the property. `due-window-days` changes the insight only;
`GET /wealth-snapshot` keeps its 30-day `upcomingLiabilityDues`.

### Time, determinism and errors

Today is the snapshot's `asOfDate` in `Asia/Ho_Chi_Minh`; every age and due day counts from it. Two reads
on the same day over the same records under the same thresholds return the same bytes. `401` without a
valid token, `405` for another method, `406` for a non-JSON `Accept`; there is no input, hence no `400`,
and a `userId` query parameter is ignored.

### Not here

Stored or historical insights, user-set thresholds, notifications, a priority order or a "top three"
selection (the client picks which `ATTENTION` cards the overview strip shows), Vietnamese copy, an `asOf`
parameter. The financial-health indicators (#83) are a separate route with their own rules and
thresholds (see *Financial-health indicators and insights*).

### Verified by hand, not by the suite

Shipped on Product Owner direction with no automated test. The scenarios, written before the code, are
in `plans/261124-0956-GH-68-snapshot-insights/phase-01-test-scenarios.md`; the run is recorded in
`plans/reports/manual-verification-261124-1010-GH-68-snapshot-insights.md` and is reproduced by the
scripts in `plans/261124-0956-GH-68-snapshot-insights/scripts/`.

## Pilot list bounds, error shape and local fixtures — implemented

Issue #107: what the frontend may rely on when a list grows or a form fails, so no screen needs a
layout-specific workaround on phone or desktop. Nothing here changes the contract; it states, with
measurements, what the routes above already do. The fixtures that produce the data are described in
[`local-fixtures-guide.md`](local-fixtures-guide.md).

### Lists are whole, ordered and unpaged

Measured on the long-lists fixture (60 assets, 24 valuations, 40 liabilities, 120 entries, 15 goals,
20 feedback entries), local API and PostgreSQL 18.6, five requests each:

| Route | Elements | Bytes | Median / slowest |
|---|---|---|---|
| `GET /assets` | 60 | 32 454 | 5 ms / 6 ms |
| `GET /assets/{assetId}/valuations` | 24 | 8 562 | 5 ms / 7 ms |
| `GET /liabilities` | 40 | 20 408 | 4 ms / 5 ms |
| `GET /cash-flow-entries` | 120 | 52 394 | 5 ms / 6 ms |
| `GET /cash-flow-occurrences` (one year) | 367 | 86 113 | 5 ms / 9 ms |
| `GET /goals` | 15 | 6 435 | 4 ms / 6 ms |
| `GET /goal-projections` | 15 | 53 953 | 5 ms / 6 ms |
| `GET /feedback` | 20 | 6 554 | 4 ms / 5 ms |
| `GET /wealth-snapshot` | object | 63 844 | 6 ms / 11 ms |

- **Every list returns every record.** No route truncates, caps or pages. A client renders the array it
  gets, and a count it shows is the array's length.
- **Paging parameters are ignored.** `page`, `limit`, `offset`, `size`, `per_page` and `cursor`, alone or
  together, return the same bytes as the request without them. Do not send them expecting a page.
- **Order is stable.** Two identical requests return identical bytes, for the default order and for every
  `sort` key. Records equal on every sort column are ordered by `id`, so two assets both named
  `Vàng miếng SJC 1 lượng` on the same date never swap between renders.
- **Names come back exactly as sent**, up to the 120-character maximum, diacritics intact. Wrapping and
  truncation are the client's.
- **Order by `name` follows the database collation.** On the local `postgres:*-alpine` image that is code
  point order, so `Đất nền Long An` and `Ô tô Kia Morning` sort after every Latin `Z`; the wealth
  snapshot orders names with a Vietnamese collator instead. Both are stable, but they differ.

Pagination is not needed for the pilot: the largest list a pilot user can plausibly reach is a few
hundred rows below 100 KB, answered in under 25 ms locally. The [`What is not here`](#what-is-not-here)
entry on pagination stands.

### Every error can be placed on screen

- Every error under `/api/v1/**` was `application/problem+json` with `type`, `title`, `status`, `detail`,
  `instance` and `correlationId`, across 400, 404, 405, 406, 409 and 415, and no request returned a 5xx.
  The `401` from the authentication entry point is the exception: its body has no `instance` member.
- `validation-failed` names each field in `errors[].field` with the request member's own name, at the top
  level: request bodies are flat, so the asset's unit count is `quantity`, not `instrument.quantity`. A
  rejected query parameter is named by the parameter (`sort`, `category`, `q`, `effectiveFrom`, `from`,
  `to`, `month`).
- **Field rules are checked before rules that relate fields.** A request that breaks both reports only
  the field rules; once those pass, every cross-field rule is reported at once. A form may therefore
  need a second round trip to show everything.
- `malformed-request` has no `errors`. It is what a request the server cannot parse returns — truncated
  JSON, a body date such as `2026-13-45` or `12/09/2026`, a body enum in the wrong case, text where a
  number belongs, a `confirm` that is not a boolean, a path identifier that is not a UUID. A form that sends ISO dates, enum
  constants and numbers from its own controls never meets it; when it does, show it as a form-level
  error.
- Another user's identifier and one that exists nowhere return the same `404` body byte for byte, once
  the identifier in `instance` is set aside, on every read, edit, delete, preview and valuation route.
- `409 linked-records` always carries `impact`, the same object the deletion-impact preview returns.
- `X-Correlation-Id` sent by the client comes back in the header and in `correlationId`, and the header
  is exposed to `http://localhost:8081`.

### What the published schema tells a form

`openapi.json` carries `maxLength` for every bounded string (so a text input can set `maxlength`),
`minimum`, `exclusiveMinimum` or `maximum` for every bounded number, `enum` for every choice, `required`
for mandatory members, and `pattern` for the feedback `screen`. It does not carry the number of decimals
an amount accepts (`@Digits`, for example 2 for an amount and 6 for a rate), that a required name must not
be blank (it publishes `minLength: 0`), or any rule about dates and related fields; those are in each
resource's section above.

### Verified by hand, not by the suite

The scenarios are `plans/261124-0958-GH-107-a11y-backend-support/phase-01-test-scenarios.md`, the
measuring scripts sit beside them, and the run is
`plans/reports/manual-verification-261124-0958-GH-107-a11y-backend-support.md`.

## Validation hardening — implemented

Issue #98. Every write route and every query parameter was run through one negative-input matrix — signs,
column bounds, impossible and out-of-range dates, currencies, Unicode blanks, `U+0000`, lengths, enums,
JSON types, empty and non-JSON bodies, non-UUID and other users' identifiers — on real PostgreSQL, before
and after the change. What follows is the rule set that run confirmed. Design #96 for the feature was not
yet approved when it shipped; the assumptions and the questions left for the Product Owner are in
`plans/261124-1003-GH-98-validation-hardening/plan.md` and the report.

Three promises hold on every route:

- **No input reaches PostgreSQL as a 500.** Every value the database cannot hold — too many digits, a
  date outside its calendar, `U+0000` in text — is refused before a statement runs.
- **No error repeats what was sent.** `detail` is the taxonomy's fixed text, `errors[].message` is one of
  the sentences below, and neither names a class, column, constraint or value. `instance` is the request
  path, as RFC 9457 defines it.
- **What is stored is what was sent**, or the request is refused. No date, enum or text is guessed,
  shifted or silently truncated.

### Which problem type

| The request | Problem | `errors` |
|---|---|---|
| Valid JSON of the right shape, a value breaks a rule | `validation-failed` | one entry per problem, all at once |
| A query parameter breaks a rule | `validation-failed` | the parameter is the `field` |
| Jackson cannot build the request record: empty body, `null`, `[]`, truncated JSON, a JSON type the member cannot take (`"abc"` or `true` for an amount), an unknown enum constant, an enum sent as a number, a date not in the form below, a number with more than 1,000 digits or an exponent past `int` | `malformed-request` | none; switch on `type` |
| A path identifier that is not a UUID, `confirm` that is not a boolean | `malformed-request` | none |
| A body that is not `application/json` | `unsupported-media-type` (415) | none |
| Another user's record on the path | `not-found`, byte-identical to an identifier that exists nowhere apart from `instance` and `correlationId` | none |
| Another user's record named in the body (`collateralAssetId`, `linkedAssetId`, `linkedLiabilityId`, `correctsValuationId`) | `validation-failed` on that member, the same entry as for an identifier that exists nowhere | one |

### Shared rules

| Kind | Rule | Where it lives |
|---|---|---|
| Money and amounts | `@Digits` mirrors the column: `NUMERIC(19, 2)` → 17 integer digits and 2 decimals, `NUMERIC(19, 6)` → 13 and 6, `NUMERIC(7, 4)` → 3 and 4, `NUMERIC(5, 2)` → 3 and 2. The sign rule is each field's own (below). An exponent form such as `1e400` is a number like any other and is judged by the same bound | request records |
| Date in a JSON body | A JSON **string** `YYYY-MM-DD`: four-digit year from `0001`, a real month and day. Refused as `malformed-request`: `2026-02-30`, a day count such as `20000`, an array `[2026,9,12]`, a date-time with or without an offset, a signed or five-digit year, and year `0000` (PostgreSQL stores it as `0001 BC` and hands it back as `0001`). An empty string `""` is `null`, as before | `shared/validation/StrictDateConfiguration` |
| Date compared with today | Today is the civil date in `Asia/Ho_Chi_Minh`, never UTC | `shared/validation/EnteredDates` |
| Date in a query parameter | Same grammar; a bad value is `validation-failed` naming the parameter | each route's parser |
| Currency | `VND` or `USD`, exact case. A number is no longer read as the enum's position: `"currency": 1` was a `201` **USD** liability before this issue | `spring.jackson.datatype.enum.fail-on-numbers-for-enums` |
| Text | Surrounding blank space removed, where blank is Java whitespace, every Unicode space separator (`U+00A0`, `U+3000`, …) and the zero-width `U+200B`, `U+2060`, `U+FEFF`. A required field left with nothing is `must not be blank`; an optional one becomes `null`. `U+0000` anywhere is refused, never stripped. Lengths are `@Size` on the value sent, in UTF-16 code units | `shared/validation/TextInput` |
| Unknown members | Dropped, as Spring Boot's default; nothing is applied and nothing is reported | — |
| Scalar coercion | Left as Jackson does it: a JSON number for a text member is its text (`12345` → `"12345"`), and a JSON string holding a number for an amount is that number (`"2400000000"`) | — |
| Message language | English. The request locale is fixed to `en` (`spring.web.locale`), and every annotation carries its message | `application.yml`, request records |

### The sentences

One kind of mistake has one sentence on every route. These are the shared ones; a bound particular to one
field (`must be between 1 and 7`, `must be at most 100`) is in that resource's section. Clients switch on
`field`; the text is for logs and developers.

| Sentence | When |
|---|---|
| `must not be null` | a required body member is absent or `null`, or `""` for a date or an amount |
| `must be present` | a required query parameter is absent or blank |
| `must not be blank` | required text with nothing left once blank space is removed |
| `must not contain a null character` | `U+0000` in any text |
| `must be at most N characters` | over a length bound |
| `must not be negative` / `must be greater than zero` | the sign rule of a zero-allowed / strictly positive amount |
| `must have at most I integer digits and F decimals` | over a column's precision or scale |
| `must be a calendar date in the form YYYY-MM-DD` | a date query parameter |
| `must be a calendar month in the form YYYY-MM` | a month query parameter (`month` of the report, `from` of the forecast) |
| `must not be in the future` | an entered date after today in `Asia/Ho_Chi_Minh` |
| `must be one of …` | an unknown query filter or sort value, listing the accepted constants, never the value sent |

The cross-field sentences of each resource (`must not be before the start date`, `must match the asset's
currency`, `must be absent for a VND valuation`, …) are listed in its own section and did not change.

### What changed, by module

| Module | Before | Now |
|---|---|---|
| Every JSON body | `"currency": 1` created a USD record and `"category": 0` the first category; a date as a number, an array or a date-time was accepted and silently converted; `-5000-01-01` and `+999999999-12-31` were a 500; `+10000-01-01` and `0000-01-31` were stored, the second read back a year later | `malformed-request` for each |
| Profile | `displayName` of `U+00A0` was stored and greeted the user with a blank; `U+0000` was a 500; over 120 characters said `size must be between 0 and 120` | `must not be blank`, `must not contain a null character`, `must be at most 120 characters` |
| Exchange-rate settings | Default validator messages, translated by `Accept-Language` (`muss größer 0 sein`); `must be greater than 0`; `numeric value out of bounds (<13 digits>.<6 digits> expected)` | `must not be null`, `must be greater than zero`, `must have at most 13 integer digits and 6 decimals`, English always |
| Assets, valuations, liabilities, cash-flow, goals, feedback | A name or note of only `U+200B`, `U+2060` or `U+FEFF` was stored and rendered as nothing | blank, as `U+00A0` already was |
| Cash-flow forecast | `from` said `must be a month in the form YYYY-MM` | `must be a calendar month in the form YYYY-MM`, the report's sentence |
| Local development sign-in | `displayName` with `U+0000` was a 500 | `validation-failed` naming it |

Nothing else moved: every `field` name, every sign rule (`amount > 0` on cash flow, `outstandingBalance ≥
0` on liabilities, `currentValue ≥ 0` on assets), every cross-field rule and every `GET` response is as
it was. The published contract did not change, because messages and Jackson's reading rules are not part
of the OpenAPI document.

### Verified by hand, not by the suite

No automated test was added, on Product Owner direction. The matrix, written before the code, is
`plans/261124-1003-GH-98-validation-hardening/phase-01-test-scenarios.md`, run by
`scenario-runner.sh` in the same folder; the before and after runs, with the response of every case, are
in `plans/reports/manual-verification-261124-1003-GH-98-validation-hardening.md`.

## Financial-health indicators and insights — implemented

A read-only, derived resource (issue #83) behind the financial-health screens of design #81: the five
indicators and six insight rules of the backbone (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:273-288`). One route,
under `bearerAuth`, owner-scoped by the token. It reads the monthly report of
`GET /api/v1/cash-flow-reports/monthly` and the forecast of `GET /api/v1/cash-flow-forecast` through
their own services, so every cash-flow figure is theirs, and reads assets and liabilities through the
`cashflow` slice's native queries (`ForecastSourceReader`), never through `assets`, `liabilities` or
`snapshot`. Nothing is stored, there is no cache and no migration.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/financial-health` | `month` (optional, `YYYY-MM`, default the current month in `Asia/Ho_Chi_Minh`) | 200, always five indicators and six rules in a fixed order; a user with no record gets five `UNAVAILABLE` indicators and six `NOT_EVALUATED` rules, never 404 |

Package `cashflow/health`, inside the `cashflow` slice beside `cashflow/reporting` and `cashflow/forecast`.

### The five indicators

Each indicator is `{indicatorId, availability, value, unit, band, bandNotDeterminedReason,
unavailableReason, partialReason, calculation}`, and `calculation` is `{formula, numeratorVnd,
denominatorVnd, referenceVnd, observedOn, sources[]}`.

| `indicatorId` | `formula` | Inputs | `unit` | `band` |
|---|---|---|---|---|
| `EMERGENCY_RESERVE_MONTHS` | `LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE` | assets in `CASH`, `BANK_ACCOUNT`, `TERM_DEPOSIT` (by category, not by `liquidity`) ÷ every recurring essential `EXPENSE` entry in effect in the month at its monthly equivalent (`MONTHLY` ×1, `QUARTERLY` ÷3, `YEARLY` ÷12, each rounded half up to two decimals); one-time expenses never count | `MONTHS`, one decimal | `OK` ≥ `reserve-ok-min-months`, `WATCH` ≥ `min-reserve-months`, else `ATTENTION` |
| `DEBT_PAYMENT_BURDEN` | `DEBT_PAYMENTS_OVER_INCOME` | the month's `DEBT_PRINCIPAL_PAYMENT` + `INTEREST_PAYMENT` occurrences ÷ `totals.income` | `FRACTION` | `OK` ≤ `debt-burden-ok-max`, `WATCH` ≤ `max-debt-payment-burden`, else `ATTENTION` |
| `FORECAST_MINIMUM_CASH_BALANCE` | `LOWEST_PROJECTED_CASH_BALANCE` | `minimumBalance.amount` and `.date` of the forecast without `from` (the three months after the current one, whatever `month` is asked for) | `VND` | `OK` ≥ `referenceVnd` (the reserve's denominator), `WATCH` ≥ 0, else `ATTENTION` |
| `PASSIVE_INCOME_SHARE` | `ASSET_LINKED_INCOME_OVER_INCOME` | `passiveIncome.total` (income linked to an asset, as in the report) ÷ `totals.income` | `FRACTION` | informational: `HIGH` ≥ `passive-income-high-min`, `MEDIUM` ≥ `passive-income-medium-min`, else `LOW` |
| `ESSENTIAL_EXPENSE_SHARE` | `ESSENTIAL_EXPENSE_OVER_EXPENSE` | the month's occurrences in `essential-categories` ÷ `totals.expense` | `FRACTION` | `OK` ≤ `essential-share-ok-max`, `WATCH` ≤ `essential-share-watch-max`, else `ATTENTION` |

- Fractions are rounded half up to six decimals, the reserve to one; every band and every rule status
  compares that rounded value, and a value **equal** to a limit is not beyond it.
- `numeratorVnd` and `denominatorVnd` are the report's own VND figures, so on the design baseline
  `16250000.00 / 180000000.00 = 0.090278` and `1850000000.00 / 61600000.00 = 30.0` can be shown as the
  calculation. Both are `null` for the minimum balance, which carries `referenceVnd` and `observedOn`
  instead, and for an `UNAVAILABLE` indicator.
- The minimum balance is banded against one month of recurring essential expense, as design #81 shows,
  not against the forecast's own `minimumBalance.referenceThreshold` (the average projected expense).
- Only the two debt categories count as debt payments. A `HOUSING` entry linked to the same loan is not
  added, and the forecast already leaves a liability schedule out when recurring entries are linked to it
  (`COVERED_BY_LINKED_ENTRIES`): design #81's rule against counting one payment twice.
- `sources[]` rows are `{sourceType, sourceId, category, role, date, amount, currency, amountVnd, cadence,
  monthlyEquivalentVnd}`; `sourceId` is what `GET /api/v1/cash-flow-entries/{id}`, `/assets/{id}` or
  `/liabilities/{id}` reads. `role` says what a row contributes: `NUMERATOR` / `DENOMINATOR` for the
  reserve and the burden; `SHARE_PART` (numerator and denominator) / `SHARE_REST` (denominator only) for
  the two shares; `OPENING_BALANCE`, then every `PROJECTED_INCOME` and `PROJECTED_EXPENSE` up to
  `observedOn`, for the minimum balance, so the opening balance plus those rows is the value. A USD row
  with no declared rate has `amountVnd: null`.

### The six rules

Each rule is `{ruleId, status, dependsOn, observed, threshold, evidence[], notEvaluatedReason}`. `status`
is `ATTENTION` when `observed.value` compares with `threshold.value` as `threshold.comparison` says, `OK`
when it does not, `NOT_EVALUATED` when it could not be judged (`observed` is then `null`).
`threshold.property` names the configuration property the value comes from.

| `ruleId` | `observed.value` | Comparison, threshold | `dependsOn` | `evidence` |
|---|---|---|---|---|
| `SPENDING_EXCEEDS_INCOME` | `totals.net`, `VND` | `LESS_THAN` `0` | none | every occurrence of the month (`INCOME`, `EXPENSE`) |
| `FORECAST_CASH_NEGATIVE` | the minimum balance, `VND`; `date` = its date | `LESS_THAN` `0` | `FORECAST_MINIMUM_CASH_BALANCE` | the indicator's sources |
| `RESERVE_BELOW_REFERENCE` | the reserve, `MONTHS` | `LESS_THAN` `min-reserve-months` (`3`) | `EMERGENCY_RESERVE_MONTHS` | the indicator's sources |
| `HIGH_DEBT_PAYMENT_BURDEN` | the burden, `FRACTION` | `GREATER_THAN` `max-debt-payment-burden` (`0.35`) | `DEBT_PAYMENT_BURDEN` | the indicator's sources |
| `LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS` | `CASH` + `BANK_ACCOUNT` today, `VND` (the forecast's opening balance) | `LESS_THAN` the VND sum of obligations in `assumptions.obligationWindow` (`due-window-days`, `30`) | none | the `CASH_ACCOUNT` assets, then each `PAYMENT_DUE` and `MATURITY_DUE` by date |
| `INCOME_CONCENTRATION` | the largest `incomeComposition` row ÷ `totals.income`, `FRACTION`; `subject` = its category | `GREATER_THAN` `max-income-source-share` (`0.6`) | none | that category's occurrences |

- An obligation is a liability whose `maturityDate` falls in the window, for its whole
  `outstandingBalance` (which already holds every payment left, so its scheduled payments are not added
  again), or else each payment its stated schedule places in the window. A payment before today is not
  counted, as in the forecast. A liability with a due date but no recurring amount (a credit card) adds
  nothing.
- A "source" of income is a category, as the report's composition groups it.
- A rule on an indicator is `NOT_EVALUATED` when that indicator is `PARTIAL` or `UNAVAILABLE`. It never
  reports `OK` on incomplete data.

### When an indicator is unavailable or partial

Nothing that cannot be computed is reported as `0`: `value` is `null` and `unavailableReason` is set.

| Reason | When | Indicators, rules |
|---|---|---|
| `NO_LIQUID_ASSETS` | no asset in a liquid category | reserve |
| `NO_RECURRING_ESSENTIAL_EXPENSES` | no recurring essential expense in effect in the month | reserve; the minimum balance keeps its value but has no band (`bandNotDeterminedReason`) |
| `NO_INCOME` | no income occurrence in the month | burden, passive share; `INCOME_CONCENTRATION` |
| `NO_EXPENSES` | no expense occurrence in the month | essential share |
| `NO_CASH_ACCOUNTS` | no `CASH` or `BANK_ACCOUNT` asset | minimum balance; liquidity rule |
| `NO_LIABILITIES` | no liability | liquidity rule |
| `NO_CASH_FLOW_IN_MONTH` | no occurrence at all in the month | `SPENDING_EXCEEDS_INCOME` |
| `MISSING_EXCHANGE_RATE` | a USD record the figure needs has no declared rate: `UNAVAILABLE` when nothing else is left, otherwise `PARTIAL` (`partialReason`) | any; the three rules that read records directly |
| `FORECAST_INCOMPLETE` | the forecast is `partial` for another reason, such as a liability maturing in the horizon with no payment schedule | minimum balance, as `partialReason` |
| `INDICATOR_PARTIAL`, `INDICATOR_UNAVAILABLE` | the indicator in `dependsOn` is not `COMPLETE` | the three rules on an indicator (`notEvaluatedReason`) |

A `PARTIAL` indicator keeps the value computed from what could be converted but has no band
(`bandNotDeterminedReason: PARTIAL_INPUTS`), because the whole value may fall in another one. A real
zero is still reported: income with no debt payment is a `0.000000` burden (`OK`).

### Thresholds and assumptions

System reference values, configured in one place (`application.yml`, `rikkaus.cashflow.health`) and
returned in every response's `thresholds` block. They are the review-fixture values of design #81, not an
approved business configuration.

| Property | Initial value | Valid |
|---|---|---|
| `reserve-ok-min-months` | `6` | `> 0`, at most 1 decimal, at most 1200 |
| `min-reserve-months` | `3` | as above, not above `reserve-ok-min-months` |
| `debt-burden-ok-max` | `0.25` | `> 0`, at most 6 decimals, not above `max-debt-payment-burden` |
| `max-debt-payment-burden` | `0.35` | `> 0`, at most 6 decimals (payments may exceed income) |
| `passive-income-high-min` | `0.5` | `(0, 1]`, at most 6 decimals |
| `passive-income-medium-min` | `0.2` | `(0, 1]`, not above `passive-income-high-min` |
| `essential-share-ok-max` | `0.7` | `(0, 1]`, not above `essential-share-watch-max` |
| `essential-share-watch-max` | `0.8` | `(0, 1]` |
| `due-window-days` | `30` | `0..3650` |
| `max-income-source-share` | `0.6` | `(0, 1]` |
| `essential-categories` | `LIVING_COSTS, HOUSING, HEALTHCARE, INSURANCE, TAX_AND_FEES, DEBT_PRINCIPAL_PAYMENT, INTEREST_PAYMENT` | at least one, expense categories only, none twice |

Each can be overridden per deployment by its relaxed-binding environment variable, for example
`RIKKAUS_CASHFLOW_HEALTH_MINRESERVEMONTHS=5` or
`RIKKAUS_CASHFLOW_HEALTH_ESSENTIALCATEGORIES=LIVING_COSTS,HOUSING,EDUCATION,…`. The application refuses to
start when one is missing or invalid, and the failure names the property. `EDUCATION` and
`OTHER_EXPENSE` are design #81's adjustable group and start outside the list.

`assumptions` returns `{asOfDate, timeZone, month, monthFrom, monthTo, forecastHorizon {from, to},
obligationWindow {from, to}, liquidAssetCategories, cashAccountCategories, essentialCategories,
debtPaymentCategories, exchangeRate {usdToVndRate, effectiveDate} | null}`, so a result can be reproduced
from the response and the records it names.

### Time, determinism and errors

Today is `asOfDate` in `Asia/Ho_Chi_Minh`, the forecast's own. Two reads on the same day over the same
records under the same configuration return the same bytes, and `month` equal to the current month
returns what no `month` does. Past and future months are accepted; the forecast horizon does not move
with them.

| Input | `message` |
|---|---|
| `month` present but blank, or not four digits, a hyphen and a real two-digit month (`2026-13`, `11/2026`, `2026-9`, a second `month`) | `must be a calendar month in the form YYYY-MM` |

`400 validation-failed` naming `month`, the value never echoed; `401` without a valid token, `405` for
another method, `406` for a non-JSON `Accept`. A `userId` query parameter is ignored.

### Not here

Stored or historical indicators, per-user thresholds or essential mapping, notifications, a priority
order among rules (the [Basic Advisor report](#basic-advisor-report--implemented) ranks them), Vietnamese copy, an `asOf` parameter, a forecast horizon chosen by the request, passive
income by category, and any reading of the wealth snapshot.

### Verified by hand, not by the suite

Shipped on Product Owner direction with no automated test. The scenarios, written before the code, are
in `plans/261127-1241-GH-83-financial-health/phase-01-test-scenarios.md`; the run is recorded in
`plans/reports/manual-verification-261127-1241-GH-83-financial-health.md` and is reproduced by the
scripts in `plans/261127-1241-GH-83-financial-health/scripts/`.

## Basic Advisor report — implemented

A read-only, composed resource (issue #92) behind the Insights destination of design #90
(`docs/basic-advisor-rule-based-report-review.html`): the backbone's rule-based report of positive
conditions, conditions requiring attention and suggested next actions
(`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:331-359`). One route, under `bearerAuth`, owner-scoped by the token.
It is not a chat interface and uses no AI or LLM.

| Route | Query | Success |
|---|---|---|
| `GET /api/v1/advisor-report` | `month` (optional, `YYYY-MM`, default the current month in `Asia/Ho_Chi_Minh`) | 200, always the three sources, the `unevaluated` block, three groups and the suggestions; a user with no record gets twelve unevaluated findings and empty groups, never 404 |

Slice `advisor` (`api`, `application`). It **composes and never recalculates**: it calls
`SnapshotInsightService.insightsFor`, `FinancialHealthService.healthFor` (with `month` unchanged) and
`GoalProjectionService.projectionsFor` in one read-only transaction, and every observation and threshold
of a finding is the upstream one. It defines no threshold, has no configuration, stores nothing and has
no migration. This is the first slice that calls another slice's application services; the ArchUnit rule
`featureSlicesDoNotDependOnEachOther` allows a dependency whose target is in another slice's
`..application..` package, as `ARCHITECTURE_TECHNOLOGY_DECISIONS.md` requires features to communicate
through explicit application interfaces, and still forbids `domain`, `persistence`, `infrastructure` and
`api`.

### Response

`{asOfDate, timeZone, month, disclaimer, priorityMarkerCount, sources[], unevaluated {count, findings[]},
positive[], attention[], suggestions[]}`.

- `asOfDate` and `timeZone` are the financial-health report's; `month` is the month it read.
- `disclaimer` is the report-level note, always shown and never dismissible: one English sentence
  (informational, based on the data the user entered and the system's reference thresholds, not financial
  advice, no outcome guaranteed). The client shows the approved Vietnamese copy.
- `sources` is always `WEALTH_SNAPSHOT` (`/api/v1/wealth-snapshot/insights`, 6), `FINANCIAL_HEALTH`
  (`/api/v1/financial-health?month=<month>`, 6), `GOAL_PROJECTION` (`/api/v1/goal-projections`, one per
  goal), with `findingCount`.
- Grouping by upstream status: snapshot `UNAVAILABLE`, health `NOT_EVALUATED`, a goal whose `status` is
  `null` → `unevaluated` (the design's "Chưa đủ dữ liệu" block, above the groups); `OK`, `ON_TRACK` →
  `positive`; `ATTENTION`, `AT_RISK`, `BEHIND` → `attention`. Every upstream result is exactly one
  finding. Groups keep source order (snapshot rules, health rules, goals in the goal list's order).

A finding is `{findingId, source, ruleId, status, tier, actionFamily, observed, threshold,
affectedRecords[], dueDate, relativeDeviation, noteId, reason}`:

| Field | Snapshot insight | Health rule | Goal |
|---|---|---|---|
| `findingId` | `WEALTH_SNAPSHOT:<ruleId>` | `FINANCIAL_HEALTH:<ruleId>` | `GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:<goalId>` |
| `status` | `OK`, `ATTENTION`, `UNAVAILABLE` → `NOT_EVALUATED` | as published | `ON_TRACK` → `OK`; `AT_RISK`, `BEHIND` → `ATTENTION`; `null` → `NOT_EVALUATED` |
| `observed {value, unit, subject, date, numeratorVnd, denominatorVnd}` | the insight's `observed` | the rule's `observed`; numerator and denominator of the indicator in `dependsOn` (reserve, burden), else `null` | `contributionCoveragePercent`, `PERCENT`; the planned and the required monthly contribution |
| `threshold {comparison, value, unit, property}` | the insight's, `property` `rikkaus.snapshot.insights.<name>` | the rule's, `property` `rikkaus.cashflow.health.<name>` | `LESS_THAN` the on-track percent of the assumption ledger, `rikkaus.goals.projection.on-track-min-coverage-percent` |
| `affectedRecords` | the evidence rows with their `name` | the evidence rows, `name: null` (health evidence carries none) | the goal and its name |
| `dueDate` | `UPCOMING_LIABILITY_DUE`: `observed.date` | `LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS`: the earliest `PAYMENT_DUE`/`MATURITY_DUE` | the target date |
| `reason` (unevaluated only) | `unavailableReason` | `notEvaluatedReason` | the first `unavailableReasons` entry, or `TIMELINE_<timeline>` |

- `observed` is `null` exactly when `NOT_EVALUATED`; `tier` and `actionFamily` are set exactly when
  `ATTENTION`.
- `affectedRecords[]` is `{sourceType, sourceId, name, route}`, each record once by `(sourceType,
  sourceId)` in upstream order. `sourceType` is `ASSET`, `LIABILITY`, `CASH_FLOW_ENTRY`, `EXCHANGE_RATE`
  or `GOAL`; `route` is `/api/v1/assets/{id}`, `/liabilities/{id}`, `/cash-flow-entries/{id}`,
  `/goals/{id}` or `/settings/exchange-rate` (the rate has no id).
- `relativeDeviation` is `|observed.value − threshold.value| / threshold.value`, six decimals HALF_UP;
  for a goal `(100 − coverage) / 100`, negative when the plan covers more than required. `null` when the
  threshold is zero (spending, forecast) or a value is missing.
- `noteId`, the item-level "Lưu ý", is one of four constants, the most specific first:
  `USER_ASSUMED_RETURN` (a goal), `FORECAST_FROM_ENTERED_SCHEDULES` (`FORECAST_CASH_NEGATIVE`),
  `USER_DECLARED_EXCHANGE_RATE` (a record is the rate or in USD), `MANUAL_ENTRY_NOT_RECONCILED`.

### Rule-code registry

This answers design #90's open question 1. The design's `S-`, `H-`, `G-` prefixes were review labels
only; the official identifier is `findingId`, owned by this route. Its parts are the upstream constants,
so a finding traces to the slice that computes it without a mapping table: the rule list of
[Wealth snapshot insights](#wealth-snapshot-insights--implemented), the rule list of
[Financial-health indicators and insights](#financial-health-indicators-and-insights--implemented), and
one `GOAL_CONTRIBUTION_COVERAGE` finding per goal of [Goal projection](#goal-projection--implemented). A
new upstream rule becomes a new `findingId` with no change to the registry's form; it needs a tier and an
action family below before it can appear in `attention`.

| `ruleId` | tier | `actionFamily` | `actionId` |
|---|---|---|---|
| `UPCOMING_LIABILITY_DUE`, `LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS`, `FORECAST_CASH_NEGATIVE` | 1 | `RECONCILE_CASH_WITH_OBLIGATIONS` | `COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS` |
| `SPENDING_EXCEEDS_INCOME` | 2 | `REVIEW_PERIOD_SPENDING` | `REVIEW_LARGEST_PERIOD_EXPENSES` |
| `HIGH_DEBT_PAYMENT_BURDEN` | 2 | `REVIEW_DEBT_PAYMENTS` | `CHECK_DEBT_PAYMENTS_AGAINST_INCOME` |
| `RESERVE_BELOW_REFERENCE`, `LOW_LIQUIDITY_SHARE` | 3 | `RECONCILE_CASH_WITH_RESERVE` | `COMPARE_LIQUID_ASSETS_WITH_RESERVE` |
| `INCOME_CONCENTRATION` | 3 | `REVIEW_INCOME_SOURCES` | `REVIEW_INCOME_SOURCE_MIX` |
| `CATEGORY_CONCENTRATION` | 3 | `REVIEW_ASSET_CONCENTRATION` | `REVIEW_ASSET_CATEGORY_SHARE` |
| `DEBT_TO_ASSET_RATIO` | 3 | `REVIEW_DEBT_LEVEL` | `REVIEW_LIABILITIES_AGAINST_ASSETS` |
| `GOAL_CONTRIBUTION_COVERAGE` | 4 | `REVIEW_GOAL_PLAN` | `CONSIDER_GOAL_PLAN_OPTIONS` |
| `STALE_VALUATION`, `STALE_EXCHANGE_RATE` | 5 | `REFRESH_RECORD` | `UPDATE_STALE_RECORD` |

### Suggestions

A suggestion is `{suggestionId, rank, priority, tier, actionFamily, actionId, action, findingIds[],
affectedRecords[], dueDate, relativeDeviation, noteIds[]}`, derived from `attention` only.

- **Merge** (design §04): two findings join one suggestion only when they share the same `actionFamily`
  **and** at least one record (same `sourceType` and `sourceId`). Applied transitively, so the result does
  not depend on visiting order: in a stressed month the card maturity (`UPCOMING_LIABILITY_DUE`) and the
  liquidity shortfall share the loan and the card, the liquidity shortfall and the negative forecast share
  the cash accounts, and all three become one suggestion. Same record but a different family stays
  separate (`CATEGORY_CONCENTRATION` and `STALE_VALUATION` on one apartment). Merging never removes a
  finding from `attention`.
- A suggestion lists its findings in rank order; `suggestionId` is their `findingId`s joined by `+`,
  `tier` the smallest, `dueDate` the nearest, `relativeDeviation` the largest, `affectedRecords` and
  `noteIds` the union.
- **Rank**: tier ascending; then `dueDate` nearest first, `null` last; then `relativeDeviation`
  descending, `null` last; then `suggestionId` ascending. The first `priorityMarkerCount` (a code
  constant, `3`, the overview's top-three contract) carry `priority: true`. Every suggestion is returned;
  there is no cap.
- `actionId` is the constant the client maps to the approved Vietnamese copy. `action` is the reference
  English wording, one fixed sentence per `actionId`, naming the first affected record when it has a
  name (the declared rate reads "the declared USD/VND exchange rate"). Every sentence uses the design's
  allowed frames, "You may review / compare / check / update / consider … then review the result.", and
  none contains *guarantee*, *will*, *ensure*, *must*, *should*, *urgent*, *immediately*, an exclamation
  mark, or a product or institution name. The record name is the user's own text.

### Time, determinism and errors

Today is the financial-health report's `asOfDate`. The snapshot and goal findings are always as of today;
only the health findings follow `month`. Two reads on the same day over the same records return the same
bytes; `month` equal to the current month returns what no `month` does.

`month` is handed to the financial-health service unchanged, so a blank or malformed value (`2026-13`,
`11/2026`, `2026-9`, a second `month`) answers exactly what `/financial-health` answers: `400
validation-failed`, `errors: [{field: "month", message: "must be a calendar month in the form YYYY-MM"}]`,
the value never echoed. `401` without a valid token, `405` for another method, `406` for a non-JSON
`Accept`. A `userId` query parameter is ignored.

### Not here

Stored, dismissed or resolved findings and their history (design #90 open question 4), a cap on the
number of suggestions (open question 5), user-set thresholds (open question 3), notifications, Vietnamese
copy, chat, an `asOf` parameter, and any figure the three upstream routes do not already publish.

### Verified by hand, not by the suite

Shipped on Product Owner direction with no automated test of its own; the refined
`ArchitectureRulesTest` and `OpenApiContractIT` cover the slice boundary and the contract. The scenarios,
written before the code, are in `plans/261128-1036-GH-92-basic-advisor/phase-01-test-scenarios.md`; the
run is recorded in `plans/reports/manual-verification-261128-1036-GH-92-basic-advisor.md` and is
reproduced by the scripts in `plans/261128-1036-GH-92-basic-advisor/scripts/`, whose `recon.jq`
reconciles every finding with the three upstream routes read in the same run.
