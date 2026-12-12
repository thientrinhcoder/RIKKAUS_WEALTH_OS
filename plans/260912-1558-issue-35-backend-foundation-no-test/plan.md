---
title: "Issue #35 backend foundation without automated tests"
description: "Establish the backend-only Spring Boot API and local PostgreSQL foundation, with build and live-runtime verification but no automated test suite."
status: in-progress
priority: P1
effort: "3 phases"
tags: [backend, spring-boot, postgresql, flyway, foundation]
created: 2026-09-12
---

# Issue #35 backend foundation without automated tests

## Outcome

Create a backend-only `services/api` Spring Boot foundation, a root PostgreSQL Compose service, and root onboarding documentation. The result is a buildable Java 25 service whose live health endpoint works against a healthy PostgreSQL container and whose non-domain `wealth` schema namespace is created by Flyway.

## Constraints and decisions

- Pin Spring Boot `4.1.1`, Java `25`, Maven Wrapper `3.3.4` using Maven `3.9.11`, and `postgres:18.6-alpine3.24`.
- Keep database evolution Flyway-only. `V1` creates only the `wealth` schema namespace; it must not create holdings, accounts, users, portfolios, or other domain tables.
- Do not add unit, integration, Testcontainers, ArchUnit, Playwright, or other automated tests, and do not install Docker.
- Preserve existing untracked and unrelated work. Modify only the files listed below during implementation.
- Verification is limited to Maven build/package with tests absent, live Compose database health, live `/actuator/health`, and Flyway/schema evidence.
- Deliberate deviation: issue #35 originally includes automated-test acceptance. This plan explicitly does not implement that criterion, must never mark it satisfied, and therefore delivers only the user-approved no-test subset of the issue.

## Non-goals

- Frontend work.
- Full OpenAPI or RFC 9457 behavior, tracked by #39.
- Authentication or ownership behavior, tracked by #42.
- CI/CD, tracked by #47.
- Phase 2 product/domain capabilities.
- Domain entities, repositories, controllers, or tables.

## Observable acceptance

- [x] `./services/api/mvnw -f services/api/pom.xml clean package` succeeds with Java 25 and produces the application artifact; no test sources or test dependencies were added.
- [ ] `docker compose --env-file .env.example up -d --wait postgres` reports the pinned PostgreSQL service healthy on a machine where Docker already exists.
- [ ] The API starts with the documented local configuration and `GET /actuator/health` returns HTTP 200 with `UP` while PostgreSQL is healthy.
- [ ] Startup evidence shows Flyway successfully applied `V1`; `flyway_schema_history` exists and schema inspection shows no domain tables.
- [x] The README documents prerequisites, configuration, build, database lifecycle, API startup, health verification, Flyway evidence, and cleanup.
- [ ] Issue #35's original automated-test acceptance remains explicitly recorded as not satisfied.

## Exact file inventory

| File | Intended change |
|---|---|
| `services/api/pom.xml` | Spring Boot parent and minimal API, Actuator, persistence, Flyway PostgreSQL, and runtime PostgreSQL dependencies; Java 25. |
| `services/api/mvnw` | Maven Wrapper 3.3.4 Unix launcher. |
| `services/api/mvnw.cmd` | Maven Wrapper 3.3.4 Windows launcher. |
| `services/api/.mvn/wrapper/maven-wrapper.properties` | Pin Maven distribution to 3.9.11. |
| `services/api/src/main/java/com/rikkaus/wealth/RikkausWealthApplication.java` | Spring Boot entry point under the architecture-approved base package. |
| `services/api/src/main/java/com/rikkaus/wealth/package-info.java` | Root package boundary documentation without domain implementation. |
| `services/api/src/main/resources/application.yml` | Environment-driven datasource, Flyway, JPA validation, and health exposure configuration. |
| `services/api/src/main/resources/db/migration/V1__baseline.sql` | Flyway-owned, non-domain baseline only. |
| `docker-compose.yml` | Root PostgreSQL service, persistent volume, health check, and environment wiring. |
| `.env.example` | Safe local example values; no secrets. |
| `README.md` | Backend foundation setup, operation, evidence, limitations, and cleanup. |
| `.gitignore` | Ignore generated Java/Maven artifacts and local environment files while retaining `.env.example`. |

No files under `src/test`, frontend paths, CI configuration, or domain packages are in scope.

## Phases

| # | Phase | Status | Dependency |
|---|---|---|---|
| 1 | [Spring Boot API skeleton](./phase-01-spring-boot-api-skeleton.md) | Completed | None |
| 2 | [PostgreSQL and Flyway baseline](./phase-02-postgresql-flyway-baseline.md) | In progress | Phase 1 |
| 3 | [Documentation and live verification](./phase-03-documentation-verification.md) | In progress | Phases 1–2 |

## Contract and blast radius

- New public runtime surface: one backend process, root Compose service `postgres`, datasource environment variables, and `GET /actuator/health`.
- New persistence contract: Flyway is the sole schema authority and JPA validates rather than creates or mutates schema.
- Root developer workflow changes are limited to `README.md`, `.env.example`, `.gitignore`, and `docker-compose.yml`.
- No existing domain, frontend, authentication, API error, OpenAPI, or CI contract is changed.
- The main compatibility risks are the deliberately forward-pinned Java/Spring versions, local port collisions, Docker availability, and PostgreSQL/Flyway compatibility.

## Risks and rollback

- Confirm Java 25 and Spring Boot 4.1.1 resolve together through the pinned wrapper; a resolution or compilation failure blocks completion and must not be hidden by changing requested versions.
- Docker is a prerequisite, not an install step. If unavailable, record live checks as unverified rather than substituting mocks.
- Use environment-backed credentials and a named volume; never commit a real `.env` or credential.
- Stop the API process and run `docker compose --env-file .env.example down` after verification. Use `down -v` only when intentionally discarding the local database volume.
- Roll back by reverting only the exact inventory above. Removing the Compose volume is separate and destructive, so it requires an explicit decision.

<!-- slug: issue-35-backend-foundation-no-test -->
