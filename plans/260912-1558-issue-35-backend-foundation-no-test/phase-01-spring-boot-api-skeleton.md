---
title: "Phase 1: Spring Boot API skeleton"
status: completed
---

# Phase 1: Spring Boot API skeleton

## Objective

Create the minimal backend module and reproducible Maven entry point without adding domain behavior or tests.

## Files

- `services/api/pom.xml`
- `services/api/mvnw`
- `services/api/mvnw.cmd`
- `services/api/.mvn/wrapper/maven-wrapper.properties`
- `services/api/src/main/java/com/rikkaus/wealth/RikkausWealthApplication.java`
- `services/api/src/main/java/com/rikkaus/wealth/package-info.java`
- `services/api/src/main/resources/application.yml`
- `.gitignore`

## Implementation steps

- [x] Create a Spring Boot `4.1.1` Maven project targeting Java `25`; include only the dependencies needed for web startup, Actuator, validation/persistence wiring, Flyway PostgreSQL support, and the PostgreSQL runtime driver.
- [x] Add Maven Wrapper `3.3.4` launchers and pin the wrapper distribution URL and checksum metadata, when supplied by the official wrapper output, to Maven `3.9.11`.
- [x] Add the application entry point and root `package-info.java`; do not create controllers, domain models, repositories, security, OpenAPI, or error contracts.
- [x] Configure datasource values from environment variables, expose only the required Actuator health endpoint, enable Flyway, and make JPA validate the schema rather than generate it.
- [x] Extend `.gitignore` narrowly for Maven/Java outputs and local `.env` files while explicitly retaining `.env.example`.

## Verification

```bash
java -version
./services/api/mvnw -version
./services/api/mvnw -f services/api/pom.xml clean package
find services/api/src -type f -path '*/test/*'
```

Pass conditions: Java reports version 25, the wrapper reports Maven 3.9.11, packaging succeeds, and the final command returns no test files. Inspect `pom.xml` to confirm the exact pins and absence of test/Testcontainers/ArchUnit dependencies. No automated-test acceptance is claimed.

Observed: Java 25.0.4 and Maven 3.9.11 through Maven Wrapper 3.3.4 were verified. An offline clean package succeeded and produced `services/api/target/rikkaus-wealth-api-0.0.1-SNAPSHOT.jar`; no test sources or test dependencies are present.

## Risks and rollback

- Dependency coordinates may differ under Spring Boot 4.1.1; resolve from Boot dependency management without loosening requested pins.
- Keep generated artifacts out of version control. Rollback is deletion/reversion of only this phase's listed files.
