---
title: "Phase 2: PostgreSQL and Flyway baseline"
status: in-progress
---

# Phase 2: PostgreSQL and Flyway baseline

## Objective

Provide a healthy local PostgreSQL runtime and prove that Flyway, not JPA, creates the non-domain `wealth` schema namespace.

## Files

- `docker-compose.yml`
- `.env.example`
- `services/api/src/main/resources/db/migration/V1__baseline.sql`

## Implementation steps

- [x] Define a root Compose `postgres` service pinned to `postgres:18.6-alpine3.24`, with environment-backed database/user/password values, a named data volume, deterministic loopback-only port mapping, and a `pg_isready` health check.
- [x] Add safe example environment values matching the Spring datasource configuration; keep actual `.env` files ignored.
- [x] Add `V1__baseline.sql` as a valid Flyway versioned migration that creates only the `wealth` schema namespace, never business tables.
- [ ] Start the database, wait for health, then start the API so Flyway applies the migration before JPA schema validation.

## Verification

```bash
docker compose --env-file .env.example config
docker compose --env-file .env.example up -d --wait postgres
docker compose --env-file .env.example ps
SPRING_PROFILES_ACTIVE=local ./services/api/mvnw -f services/api/pom.xml spring-boot:run
curl --fail --silent http://localhost:8080/actuator/health
docker compose --env-file .env.example exec -T postgres psql -U rikkaus -d rikkaus -c 'TABLE flyway_schema_history;'
docker compose --env-file .env.example exec -T postgres psql -U rikkaus -d rikkaus -c "SELECT schemaname, tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog', 'information_schema') ORDER BY 1, 2;"
```

If `.env.example` uses different documented example names, substitute those exact values in the two `psql` commands. Pass conditions: Compose is healthy, the health request returns `UP`, Flyway records version `1` as successful, the `wealth` schema exists, and there are no domain tables. Capture startup log evidence that Flyway ran successfully.

Observed: `docker compose --env-file .env.example config` succeeds with `postgres:18.6-alpine3.24` and `127.0.0.1:5432` binding. Live image pull, container health, API health, Flyway history, and schema inspection remain unverified because Docker Desktop's containerd returned a blob input/output error.

## Risks and rollback

- Port `5432` or `8080` may already be owned; identify the owner and do not start duplicate project processes or silently choose a different contract.
- Do not install Docker. If it is missing, build verification may pass but live acceptance remains unverified.
- Stop the API cleanly and run `docker compose --env-file .env.example down`. Preserve the named volume unless its explicit removal is approved.
