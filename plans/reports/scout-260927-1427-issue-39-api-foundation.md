# Scout Report: Issue #39 API Foundation Context

> Prepared: 2026-09-27
> Scope: Surrounding facts for issue #39 ([TASK][Backend][MVP 0] API contract, errors & typed client foundation)

## 1. Frontend consumer state

Frontend app already has API-aware infrastructure partially built.

**Environment variable:**
- `EXPO_PUBLIC_API_BASE_URL` defined in `apps/mobile/.env.example:1`
  - Default value: `http://localhost:8080`
  - Public client configuration (no secrets allowed per README.md:109)

**Dependencies already installed (`apps/mobile/package.json`):**
- TanStack React Query `^5.102.8` (line 7)
- Zod `^4.6.4` (line 22)
- Both essential for typed client foundation

**API client infrastructure already built:**
- `apps/mobile/src/features/health/health-client.ts` — raw fetch wrapper with error handling
  - `fetchHealth()` function fetches from `/actuator/health` endpoint
  - Validates response with Zod schema
  - Normalizes and validates API base URL (lines 14–34)
  - Error class hierarchy: `HealthCheckError` for categorized failures
- `apps/mobile/src/features/health/health-schema.ts` — Zod runtime schema
  - `HealthResponseSchema` validates `{status: 'UP'}` plus passthrough (line 7)
  - Exported type `HealthResponse` for TypeScript
- `apps/mobile/src/features/health/use-health-query.ts` — TanStack Query hook
  - `useHealthQuery()` wraps the client with React Query lifecycle
  - Respects abort signals for cancellation (line 13)
  - `enabled` gate prevents queries when URL not configured (line 14)

**Test infrastructure exists:**
- `apps/mobile/__tests__/health-client.test.ts` — unit tests for client
- `apps/mobile/__tests__/health-schema.test.ts` — Zod schema tests
- `apps/mobile/__tests__/health-screen.test.tsx` — integration tests
- Framework: Jest with `jest-expo` and React Native Testing Library (`@testing-library/react-native` ^14.0.1)

**Not yet present:**
- Generated API client from OpenAPI spec
- Zod schemas for domain entities
- Mock fixtures or MSW mocking library
- Typed error handling beyond `HealthCheckError`

---

## 2. README developer workflow documentation

**Build API command (`README.md:44–46`):**
```bash
./services/api/mvnw -f services/api/pom.xml clean package
./services/api/mvnw -f services/api/pom.xml spring-boot:run
```

**Start PostgreSQL command (`README.md:33–34`):**
```bash
docker compose --env-file .env.example up -d --wait postgres
docker compose --env-file .env.example ps
```

**Run the app command (`README.md:113–116`):**
```bash
npm --prefix apps/mobile run web
npm --prefix apps/mobile run ios
npm --prefix apps/mobile run android
```

**Verify health command (`README.md:62`):**
```bash
curl --fail --silent http://localhost:8080/actuator/health
```
Expected response: HTTP 200 with `{"status":"UP"}`

**Explicit scope limit statement (`README.md:154–158`):**
> "This foundation deliberately contains no domain endpoints or tables, authentication, ownership logic, **full OpenAPI/RFC 9457 conventions**, CI/CD pipeline, domain UI, or Phase 2 behavior. Those are owned by their dedicated delivery tasks."

> Line 157: "To favor time-to-market, the backend slice contains no unit, integration, Testcontainers, or ArchUnit tests."

---

## 3. Docker Compose and environment configuration

**Docker Compose service definition (`docker-compose.yml:1–17`):**
- Single service: `postgres` image `postgres:18.6-alpine3.24` (line 3)
- Environment variables:
  - `POSTGRES_DB` (default: `rikkaus`)
  - `POSTGRES_USER` (default: `rikkaus`)
  - `POSTGRES_PASSWORD` (default: `rikkaus-local-only`)
  - `POSTGRES_PORT` (default: `5432`)
- Port binding: `127.0.0.1:${POSTGRES_PORT}:5432` (line 9)
- Named volume: `rikkaus-postgres-data:/var/lib/postgresql` (line 11)
- Healthcheck (lines 12–17):
  - Test: `pg_isready` against `$POSTGRES_USER` and `$POSTGRES_DB`
  - Interval: 5s, timeout: 5s, retries: 10, start_period: 10s

**Environment variables file (`.env.example`):**
```
POSTGRES_DB=rikkaus
POSTGRES_USER=rikkaus
POSTGRES_PASSWORD=rikkaus-local-only
POSTGRES_PORT=5432
DB_URL=jdbc:postgresql://localhost:5432/rikkaus
```

**No other services:** Only PostgreSQL is defined; no Redis, message broker, or other infrastructure.

---

## 4. Contract/error/correlation expectations in product documentation

**From ARCHITECTURE_TECHNOLOGY_DECISIONS.md:**

**Line 47 — REST API versioning:**
> "API style | Versioned REST/JSON under `/api/v1`"

**Line 110 — OpenAPI publication:**
> "API contract | OpenAPI 3 generated with a Spring Boot-compatible `springdoc-openapi` release"

**Line 139 — REST resource pattern:**
> "Use REST resources under `/api/v1`; publish the OpenAPI contract for frontend and QA."

**Line 141 — Exact-decimal money:**
> "Store monetary values and exchange rates as exact decimal types. Never use binary floating-point for financial calculations."

**Line 143 — RFC 9457 Problem Details:**
> "Return consistent RFC 9457 Problem Details error responses."

**Line 239 — Correlation IDs and structured logging:**
> "API logs are structured and include correlation IDs without financial payloads."

**From RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:**

**Lines 396–404 — Exact-decimal requirement in core calculations:**
> "All calculations must use decimal-safe money arithmetic. Do not use binary floating-point for stored monetary values."
> "The conversion must retain the rate and date used for traceability."

**From README.md scope limits (line 157):**
> Acknowledges that "full OpenAPI/RFC 9457 conventions" are deliberately out of MVP 0 scope and owned by #39.

**From RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:**

**Line 30 — "API Ready" definition (Vietnamese):**
> "Backend đã chốt OpenAPI/schema, error contract, quyền sở hữu dữ liệu và cung cấp fixture hoặc endpoint chạy được."
> Translation: "Backend has finalized OpenAPI/schema, error contract, data ownership and provided fixtures or working endpoints."

**Line 47 — Issue #39 acceptance:**
> "#39 API contract, errors & typed client foundation" → "OpenAPI/error envelope và backend CI/preview baseline sẵn sàng"
> Translation: "OpenAPI/error envelope and backend CI/preview baseline ready"

**No conflicts detected:** All statements consistently require `/api/v1`, OpenAPI 3 with springdoc, RFC 9457 Problem Details, structured logging with correlation IDs, and exact-decimal arithmetic.

---

## 5. Existing plan conventions

**Issue #35 plan (260912-1558-issue-35-backend-foundation-no-test):**

Frontmatter fields (`plan.md`):
```yaml
---
title: "..."
description: "..."
status: in-progress
priority: P1
effort: "3 phases"
tags: [...]
created: 2026-09-12
---
```

Plan structure:
- Root `plan.md` with outcome, constraints, non-goals, observable acceptance, exact file inventory, phases table, contract/blast radius, risks/rollback
- Separate phase files: `phase-01-*.md`, `phase-02-*.md`, etc.
- Phase files contain context, requirements, files, steps, validation, risk sections
- Acceptance criteria in checkbox format: `- [ ] item`
- File inventory as Markdown table with columns: `File | Intended change`

**Slug trailer:** Yes, used at end of `plan.md`:
```
<!-- slug: issue-35-backend-foundation-no-test -->
```

**Recent plan (260927-0728-issue-37-design-system-component-kit):**

Frontmatter fields (`plan.md`):
```yaml
---
title: "..."
description: "..."
status: pending
priority: P1
effort: 88h
issue: 37
branch: thientrinhcoder/feat/issue-37-design-system-component-kit
tags: [...]
blockedBy: []
blocks: []
created: 2026-09-27
---
```

**Variation note:** Recent plan includes explicit `issue`, `branch`, `blockedBy`, `blocks` fields absent from issue #35. Effort format changed from `"3 phases"` to `88h`.

Both use:
- "Outcome" section at top
- "Non-goals" section
- "Acceptance criteria" with checkboxes
- "Phases" table with `#, Phase, [Issue], Status` columns
- Phase files with structured sections

**House style rule:** Plans use YAML frontmatter, outcome/constraints/non-goals/acceptance sections, phases table, separate phase files, and slug trailer.

---

## 6. Existing half-built API foundation work

**Grep across full repo (excluding node_modules, target, .git, .expo):**

| Term | Hits | Locations |
|---|---|---|
| `api/v1` | 2 | ARCHITECTURE_TECHNOLOGY_DECISIONS.md:47, :139 |
| `ProblemDetail` | 0 | None |
| `problem+json` | 0 | None |
| `correlation` | 2 | ARCHITECTURE_TECHNOLOGY_DECISIONS.md:239; MVP_BACKBONE.md (not found, actually in ARCHITECTURE only) |
| `traceparent` | 0 | None |
| `springdoc` | 1 | ARCHITECTURE_TECHNOLOGY_DECISIONS.md:110 (only in decision doc, not implemented) |
| `v3/api-docs` | 0 | None |
| `openapi` | 5 | ARCHITECTURE_TECHNOLOGY_DECISIONS.md:47, 110, 139; README.md:157; MVP_DELIVERY_BACKLOG.md:30, 47; plans:260912-..., 260919-..., 260913-issue-34; brainstorm reports (7 refs total) |
| `X-Request-Id` | 0 | None |

**Conclusion:** No half-built API contract, error, or correlation infrastructure exists in code. These are all documented requirements awaiting implementation in #39.

---

## 7. Build, test, and CI harness reality

**Test directory in services/api:** Does not exist.
- `services/api/src/` contains only `main/` subdirectory
- No `src/test/` directory present

**CI configuration:** Absent.
- No `.github/workflows/` directory
- No `Jenkinsfile` at repository root
- No CI references except in architecture decision doc and plan templates

**Lint/format config for Java:** Absent.
- `services/api/pom.xml` contains no `spotless-maven-plugin`, `checkstyle`, or `maven-compiler-plugin` configuration
- Only Spring Boot parent and minimal plugins: `spring-boot-maven-plugin` (line 60)

**Root build script:** Does not exist.
- No `.sh`, `.bash`, `Makefile`, or `*.sh` files at repository root
- Only `docker-compose.yml` found

**Maven Wrapper present:** Yes.
- `services/api/mvnw` and `mvnw.cmd` exist
- Maven version pinned in `.mvn/wrapper/maven-wrapper.properties`

---

## Summary of constraints for issue #39 plan

1. **API contract must**: `/api/v1` REST, OpenAPI 3 via springdoc-openapi, RFC 9457 Problem Details, correlation IDs in structured logs
2. **Backend arithmetic**: Exact-decimal (not binary floating-point) for money and rates
3. **Frontend integration ready**: TanStack Query, Zod, fetch wrapper already installed; health endpoint pattern established
4. **No pre-existing code**: No ProblemDetail, OpenAPI spec, correlation logic, or test infrastructure to reuse
5. **Plan conventions**: YAML frontmatter with `title`, `description`, `status`, `priority`, `effort`, `tags`, `created`; optional `issue`, `branch`, `blockedBy`, `blocks`; outcome/constraints/non-goals/acceptance sections; phases table and separate phase files; `<!-- slug: -->` trailer
6. **Test infrastructure absent**: No `src/test`, no CI, no formatting config—all must be built as part of foundation
7. **Docker and npm present**: Frontend tests use Jest/Testing Library; backend must add JUnit 5, Testcontainers, springdoc, and formatting plugins

---

<!-- slug: scout-issue-39-api-foundation -->
