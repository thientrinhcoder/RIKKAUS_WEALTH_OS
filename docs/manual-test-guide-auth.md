# Manual test guide — sessions, the web refresh cookie, and local dev sign-in

The web refresh cookie and the `local`-only development sign-in (issue #41) ship with no new automated
test, by Product Owner direction. This guide is the replacement and also the way to obtain a real session
on a machine without a Google OAuth client. The contract is in
[`api-contract-conventions.md`](api-contract-conventions.md#web-session-cookie); the full case list is
[`plans/261122-1629-GH-41-be-auth-contract/test-cases.md`](../plans/261122-1629-GH-41-be-auth-contract/test-cases.md);
the recorded run is
[`plans/reports/manual-verification-261122-1638-GH-41-be-auth-contract.md`](../plans/reports/manual-verification-261122-1638-GH-41-be-auth-contract.md).

Nothing here needs a Google account.

## 1. Start Postgres and the API

A shell in the repository root, Docker, and JDK 25 (the system default is often 21). Reuse a running
`rikkaus_wealth_os-postgres-1` container if `docker ps` shows one.

```bash
docker compose up -d postgres
```

```bash
JAVA_HOME=/opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home ./services/api/mvnw -f services/api/pom.xml package -DskipTests
```

Find the jar with `find services/api -name 'rikkaus-wealth-api-*.jar'` and run it with the **`local`**
profile — the development sign-in does not exist under any other:

```bash
SERVER_PORT=8380 /opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home/bin/java -jar <jar> --spring.profiles.active=local
```

The `local` profile allows the origin `http://localhost:8081` (Expo web) and sets
`rikkaus.auth.refresh-cookie.secure=false` because it serves plain http.

## 2. Get a session (agents and developers)

### Native style — token in the body

```bash
curl -s -X POST http://localhost:8380/api/v1/auth/dev-sign-in -H 'Content-Type: application/json' -d '{"email":"an.nguyen@example.com","displayName":"An Nguyễn"}'
```

Answer 200, the same shape as `/auth/google`:
`{"accessToken":"…","tokenType":"Bearer","expiresInSeconds":900,"refreshToken":"…","user":{"id":"…","email":"an.nguyen@example.com","displayName":"An Nguyễn"}}`.
The account is created on first use (`google_subject = local-dev|an.nguyen@example.com`) and reused
afterwards. Use `accessToken` as `Authorization: Bearer …` on any domain route.

### Web style — token in the cookie

```bash
curl -s -c jar.txt -X POST http://localhost:8380/api/v1/auth/dev-sign-in -H 'Content-Type: application/json' -H 'X-Rikkaus-Client: web' -H 'Origin: http://localhost:8081' -d '{"email":"an.nguyen@example.com","displayName":"An Nguyễn"}'
```

The body has no `refreshToken`; the response carries
`Set-Cookie: rikkaus_refresh=…; Path=/api/v1/auth; Max-Age=2592000; HttpOnly; SameSite=Strict`.

From the web app (Expo web on `http://localhost:8081`), the same call is:

```js
await fetch("http://localhost:8380/api/v1/auth/dev-sign-in", {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json", "X-Rikkaus-Client": "web" },
  body: JSON.stringify({
    email: "an.nguyen@example.com",
    displayName: "An Nguyễn",
  }),
});
```

### From the Expo web app

Start Expo web with the development sign-in enabled (dev bundles only; `expo export` never includes it):

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:8380 EXPO_PUBLIC_DEV_SIGN_IN=local npx expo start --web
```

`/sign-in` then shows **Đăng nhập phát triển** below the Google entry. It calls the same route in web
mode, so the browser holds `rikkaus_refresh` and a reload restores the session. Expo web on a port other
than 8081 needs that origin in `API_ALLOWED_ORIGINS`. The executed frontend cases are in
[`plans/261123-GH-41-identity-session/test-cases.md`](../plans/261123-GH-41-identity-session/test-cases.md).

## 3. Check the cookie lifecycle

| Step                        | Command                                                                                                                                                                                                          | Expect                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Renew via cookie            | `curl -s -b jar.txt -c jar.txt -X POST http://localhost:8380/api/v1/auth/refresh -H 'X-Rikkaus-Client: web' -H 'Origin: http://localhost:8081'`                                                                  | 200, new `accessToken`, no `refreshToken` in body, new cookie in `jar.txt` |
| CSRF: cookie without header | `curl -s -b jar.txt -X POST http://localhost:8380/api/v1/auth/refresh`                                                                                                                                           | 403 `urn:rikkaus:problem:forbidden`; the cookie still works afterwards     |
| CSRF: foreign origin        | `curl -s -b jar.txt -X POST http://localhost:8380/api/v1/auth/refresh -H 'X-Rikkaus-Client: web' -H 'Origin: https://evil.example'`                                                                              | 403 `Invalid CORS request`; the cookie still works afterwards              |
| Reuse revokes               | save the cookie, renew once, then renew with the saved value                                                                                                                                                     | 401 `unauthorized`, and the newer cookie is 401 too                        |
| Sign out                    | `curl -s -i -b jar.txt -c jar.txt -X POST http://localhost:8380/api/v1/auth/logout -H 'X-Rikkaus-Client: web' -H 'Origin: http://localhost:8081'`                                                                | 204 with `Set-Cookie: rikkaus_refresh=; Max-Age=0`                         |
| Preflight                   | `curl -s -i -X OPTIONS http://localhost:8380/api/v1/auth/refresh -H 'Origin: http://localhost:8081' -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type,x-rikkaus-client'` | 200 with `Access-Control-Allow-Credentials: true` and the exact origin     |

## 4. Walk the identity screens in the web app

Sign in from `/sign-in` with **Đăng nhập phát triển** (section 2), then check each row at 360px and
1440px wide. The recorded screenshots are under
[`plans/261128-1034-epic-1-design-refresh-alignment/evidence/after/`](../plans/261128-1034-epic-1-design-refresh-alignment/evidence/after/).

| Screen | How to reach it | Expect |
|---|---|---|
| Sign-out, cancel | Tap the avatar (initials, label `Mở xác nhận đăng xuất`) in the navy top bar, then **Tiếp tục sử dụng** | `Đăng xuất khỏi Rikkaus?` opens in one tap; cancelling closes it and the shell stays signed in |
| Sign-out, confirm | Tap the avatar, then **Đăng xuất** (white button, red text and border, alert icon) | The session ends and `/sign-in` shows the entry screen; a reload does not restore the session |
| Sign-out failure | Stop the API, then confirm sign-out | A snackbar `Chưa đăng xuất được. …` with **Thử lại**; the shell stays signed in |
| Expired | Signed in, copy the `rikkaus_refresh` cookie value from DevTools and spend it once with `curl` (section 3, "Reuse revokes"), then reload the tab | The restore's renewal is refused: `Phiên đăng nhập đã hết hạn` replaces the shell and no financial content is visible behind it |
| Revoked | As above, but do not reload: wait until the 15-minute access token has expired, then refocus the tab | The session check and its renewal are refused: `Phiên đăng nhập đã kết thúc`; signing in again opens Tổng quan, not the previous deep link |
| Read-denied | Open `/holdings/00000000-0000-4000-8000-000000000000` | `Không thể mở mục này` in error tone, announced as an alert, with **Quay lại Tổng quan** and the bordered **Về trang trước an toàn** |

There is no `/profile` page any more; the avatar is the only sign-out entry.

## 5. Confirm the development sign-in is absent elsewhere

Run the same jar without `--spring.profiles.active=local` (supply `RIKKAUS_JWT_SECRET`, 32+ bytes) and
`POST /api/v1/auth/dev-sign-in`: 401 without a token, 404 `not-found` with a valid one. It is also absent
from `services/api/openapi/openapi.json`.

## 6. Clean up

Stop the API process you started. Development accounts can be removed with
`delete from wealth.users where google_subject like 'local-dev|%';` (their sessions cascade).
