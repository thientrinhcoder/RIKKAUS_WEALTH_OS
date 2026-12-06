---
title: "Phase 3: Documentation and live verification"
status: in-progress
---

# Phase 3: Documentation and live verification

## Objective

Document the backend workflow and perform the complete, deliberately non-automated acceptance pass without overstating issue #35 completion.

## Files

- `README.md`

## Implementation steps

- [x] Document prerequisites exactly: Java 25 and an existing Docker installation; Maven is supplied by the wrapper.
- [x] Document `.env.example` usage, build/package, database startup and health, API startup, `/actuator/health`, Flyway history and `wealth` schema inspection, normal shutdown, and optional destructive volume cleanup.
- [x] State the version pins, Flyway-only schema rule, lack of domain tables, and current exclusions (#39, #42, #47, frontend, Phase 2).
- [x] State prominently that no automated tests are included and issue #35's original automated-test acceptance criterion is intentionally not satisfied.
- [x] Run the Maven package command from the repository root and record the observed result.
- [ ] Run the live PostgreSQL, API health, Flyway, schema, and cleanup commands from the repository root; do not replace unavailable checks with mocks or inferred success.

## Verification

```bash
./services/api/mvnw -f services/api/pom.xml clean package
docker compose --env-file .env.example up -d --wait postgres
docker compose --env-file .env.example ps
SPRING_PROFILES_ACTIVE=local ./services/api/mvnw -f services/api/pom.xml spring-boot:run
curl --fail --silent http://localhost:8080/actuator/health
docker compose --env-file .env.example exec -T postgres psql -U rikkaus -d rikkaus -c 'TABLE flyway_schema_history;'
docker compose --env-file .env.example exec -T postgres psql -U rikkaus -d rikkaus -c "SELECT schemaname, tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog', 'information_schema') ORDER BY 1, 2;"
docker compose --env-file .env.example down
```

Pass conditions: packaging succeeds with no tests present, PostgreSQL is healthy, the API health response is `UP`, Flyway version `1` is successful, and schema evidence contains no domain tables. README commands match the implemented names and paths. The original automated-test criterion remains failed by design.

Observed: the README is complete and its commands and schema queries were reviewed against the implementation. Packaging passed, but the live PostgreSQL, API health, Flyway, and schema checks remain outstanding because Docker Desktop could not pull/start the PostgreSQL image.

## Contract and rollback check

- Confirm the diff contains only the inventory in `plan.md`, introduces no frontend/domain/auth/OpenAPI/CI behavior, and contains no secrets or generated artifacts.
- Revert the listed files to roll back source changes. Database state persists in the named volume; removing it with `docker compose --env-file .env.example down -v` is destructive and separate from source rollback.
