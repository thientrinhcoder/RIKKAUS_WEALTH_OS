# Manual test guide: membership, admin portal and support access

How to exercise invitation-only sign-in, the hidden admin API and read-only support sessions (issue
#202) against a local API, without a Google account. The contract is in
[`api-contract-conventions.md`](api-contract-conventions.md#membership-admin-portal-and-support-access--implemented).
The integration tests under `services/api/src/test/java/com/rikkaus/wealth/membership/` cover the same
rules. This guide is for seeing them on a real database.

## 1. Start Postgres and the API

Back up the local database before the first run on it, because V17 changes `wealth.users`:

```bash
docker exec rikkaus_wealth_os-postgres-1 pg_dump -U rikkaus rikkaus > ~/rikkaus-before-V17.sql
```

Build and start the API under the `local` profile, as in
[`manual-test-guide-auth.md`](manual-test-guide-auth.md#1-start-postgres-and-the-api). Override the
bootstrap list so the run uses a fake address rather than the profile's default:

```bash
RIKKAUS_BOOTSTRAP_ADMIN_EMAILS=admin.local@example.com SERVER_PORT=8380 /opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home/bin/java -jar <jar> --spring.profiles.active=local
```

Existing accounts migrate as `MEMBER`, `ACTIVE`, `FREE`, with the invitation counted as accepted:

```bash
docker exec rikkaus_wealth_os-postgres-1 psql -U rikkaus -c "SELECT role, status, plan, invitation_accepted_at = created_at AS backfilled FROM wealth.users"
```

## 2. Become the bootstrap Admin

```bash
curl -s -X POST http://localhost:8380/api/v1/auth/dev-sign-in -H 'Content-Type: application/json' -d '{"email":"admin.local@example.com","displayName":"Trịnh Thiện"}'
```

The answer is 200 and `user.adminPortal` is `true`. One `BOOTSTRAP_PROMOTION` audit row exists. Open the
admin session:

```bash
curl -s -X POST http://localhost:8380/api/v1/auth/admin/dev-sign-in -H 'Content-Type: application/json' -d '{"email":"admin.local@example.com"}'
```

The answer is 200 with `expiresInSeconds: 900` and `admin.displayName: "Trịnh Thiện"`. Keep
`accessToken` as `$ADMIN`. The member token from the first call is `$ADMIN_MEMBER`.

## 3. Invitation-only sign-in

An address with no invitation is refused, and no account is created:

```bash
curl -s -X POST http://localhost:8380/api/v1/auth/dev-sign-in -H 'Content-Type: application/json' -d '{"email":"tran.thu.ha@example.com","displayName":"Trần Thu Hà"}'
```

The answer is 403 `invitation-required`. Invite the address on the paid plan, then sign in again:

```bash
curl -s -X POST http://localhost:8380/api/v1/admin/invitations -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -d '{"email":"Tran.Thu.Ha@example.com","plan":"PAID"}'
```

The answer is 201 with `status: PENDING` and `invitedBy: "Trịnh Thiện"`. Repeat the sign-in: 200, with
`user.plan: "PAID"`, `user.invitationAccepted: false` and no `adminPortal`. Keep the token as `$MEMBER`.

- `GET /api/v1/profile` with `$MEMBER` is 403 `invitation-not-accepted`.
- `GET /api/v1/auth/session` with `$MEMBER` is 200.
- `POST /api/v1/me/invitation-acceptance` with `{"supportAccessConsent":true}` is 200 with
  `invitationAccepted: true`. Sending it again is 409 `invitation-already-accepted`.
- Inviting the same address again is 409 `member-exists`. Inviting a new address twice is 409
  `invitation-exists`.

## 4. The admin API is hidden

| Request | Expected |
|---|---|
| `GET /api/v1/admin/members`, no token | 401, the same body as `GET /api/v1/nope` |
| `GET /api/v1/admin/members` with `$MEMBER` | 404, the same members as `GET /api/v1/nope` with `$MEMBER` |
| `GET /api/v1/admin/members` with `$ADMIN_MEMBER` | 404 |
| `GET /api/v1/profile` with `$ADMIN` | 401 |
| `POST /api/v1/auth/admin/dev-sign-in` for the member's email | 404, plus an `ADMIN_SIGN_IN_REFUSED` row |

## 5. Members, plans and the last Admin

- `GET /api/v1/admin/members?q=thu.ha` returns one row with `plan: PAID` and `supportAccessConsent: true`.
- `PATCH /api/v1/admin/members/{memberId}` with `{"plan":"FREE"}` is 200, and one
  `MEMBER_PLAN_CHANGED` row has `detail` `{"from":"PAID","to":"FREE"}`.
- `PATCH` on the Admin's own id with `{"role":"MEMBER"}` is 409 `admin-self-change`.
- `GET /api/v1/admin/audit-events?size=201` is 400 `validation-failed` naming `size`.

## 6. A read-only support session

```bash
curl -s -X POST http://localhost:8380/api/v1/admin/members/<memberId>/impersonation -H "Authorization: Bearer $ADMIN" -H 'Content-Type: application/json' -d '{"reason":"Kiểm tra số dư USD hiển thị sai"}'
```

The answer is 201 with `readOnly: true` and `expiresInSeconds: 1800`. Keep the token as `$SUPPORT`.

- `GET /api/v1/assets?q=vang` with `$SUPPORT` is 200 and shows the member's assets.
- `POST /api/v1/assets` with `$SUPPORT` is 403 `impersonation-read-only`. Nothing is created.
- `GET /api/v1/me/support-access` with `$MEMBER` shows `activeSession.adminDisplayName: "Trịnh Thiện"`.
- `GET /api/v1/admin/audit-events?type=IMPERSONATION_REQUEST` lists both requests with
  `pathTemplate` `/api/v1/assets`. The query value `vang` does not appear anywhere.
- `POST /api/v1/me/impersonation/end` with `$SUPPORT` is 204. The next request with `$SUPPORT` is 401.
- `GET /api/v1/me/support-access/history` with `$MEMBER` shows the reason, `endCause: EXITED` and
  `requestCount: 2`.

Start another session, then send `PUT /api/v1/me/support-access/consent` `{"granted":false}` with
`$MEMBER`. The support token is 401 on its next request, and the session ends as `CONSENT_WITHDRAWN`.
Starting a session again is 409 `support-access-not-consented`.

## 7. Suspension

`PATCH /api/v1/admin/members/{memberId}` with `{"status":"SUSPENDED"}`. After that:

- the member's next request with `$MEMBER` is 401;
- `POST /api/v1/auth/refresh` with the member's refresh token is 401;
- a new dev sign-in for the address is 403 `account-suspended`.

## 8. Logs

```bash
grep -E 'eyJ|Kiểm tra số dư|tran.thu.ha' <api log>
```

The command finds nothing. No token, reason or member email reaches the log.

## 9. Restore

To return to the database as it was before V17:

```bash
docker exec -i rikkaus_wealth_os-postgres-1 psql -U rikkaus -c 'DROP SCHEMA wealth CASCADE; DROP TABLE IF EXISTS flyway_schema_history'
```

```bash
docker exec -i rikkaus_wealth_os-postgres-1 psql -U rikkaus rikkaus < ~/rikkaus-before-V17.sql
```
