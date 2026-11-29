# springdoc-openapi on Spring Boot 4.1.1 / Java 25 — generation and build-time publication

## Outcome

`springdoc-openapi` **3.1.1** (groupId `org.springdoc`) is the version to use. It is a GA release, published 2026-09-06, and its own POM declares `spring-boot-starter-parent` **4.1.0** as its build parent — i.e. it is built and tested against the same Boot 4.1 line the service uses (verified directly against the Maven Central raw repository, not just search UI — see Verification commands). There is no need to fall back to a milestone or RC; the 3.0.0-M1/RC1 pre-releases from late 2025 have already been superseded by GA. The legacy `2.x` line (up to 2.9.1) is the Boot-3-targeting line and must not be used on Boot 4.1.1.

For **publishing** the contract as a build artifact, the best fit given this project's constraint (JPA + Flyway + Postgres, no test infra yet) is the **test-driven snapshot approach**, not `springdoc-openapi-maven-plugin`. That plugin's own release (`org.springdoc:springdoc-openapi-maven-plugin`, latest `1.5`) was last published 2025-05-04, months before Boot 4 GA, carries no Boot-4 compatibility statement, and — more importantly — requires the full application to boot via `spring-boot-maven-plugin`'s `start`/`stop` goals during `pre-integration-test`/`post-integration-test`, which means a live PostgreSQL instance must be reachable at build time (JPA + Flyway will fail application startup otherwise). A MockMvc/`@SpringBootTest` test that calls `/v3/api-docs` and writes the JSON to a committed file avoids that requirement when combined with Testcontainers (or can be skipped/gated in environments without Docker), runs in the ordinary `test` phase, and is the pattern several teams have converged on specifically because the Maven-plugin approach has this DB-boot problem.

## Recommended approach with exact pom + yaml snippets

### 1. Dependency (pom.xml)

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>3.1.1</version>
</dependency>
```

If Swagger UI itself is not wanted at runtime (only the JSON contract), use the API-only starter instead and drop the UI dependency entirely:

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-api</artifactId>
    <version>3.1.1</version>
</dependency>
```

`springdoc-openapi-starter-webmvc-ui` pulls in `springdoc-openapi-starter-webmvc-api` transitively plus `swagger-ui` and `webjars-locator-lite` webjars (confirmed by reading the 3.1.1 POM directly, see Verification commands). No test-scope dependencies are needed to just serve `/v3/api-docs` — those only matter if you want to test with springdoc's own test harness.

Because there is currently no test dependency at all in `services/api/pom.xml`, the snapshot-test option additionally needs at minimum:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
```

(and, if the project wants the test to run without a real Postgres, Testcontainers' `postgresql` and `junit-jupiter` modules — out of scope for this specific research question, flagged as an open item below.)

### 2. application.yml

```yaml
springdoc:
  api-docs:
    path: /v3/api-docs        # default; keep explicit for clarity/pinning
  paths-to-match: /api/v1/**   # scope the contract to the versioned surface only
  swagger-ui:
    enabled: false             # disable in prod; override to true only for dev/local profile
  show-actuator: false
```

Set `springdoc.swagger-ui.enabled: false` under the production profile (or globally and flip on only for `dev`/`local` profiles) since the issue's acceptance criteria are about a published contract file, not a browsable UI in prod. `springdoc.paths-to-match` is the supported way to scope generation to `/api/v1/**` without needing `@Hidden` on out-of-scope controllers (e.g. actuator).

API `info` (title/version) has two supported mechanisms; springdoc does not expose title/version via `application.yml` properties (only path/enablement toggles live there) — it must be set via an `OpenAPI` bean:

```java
@Configuration
class OpenApiConfig {

    @Bean
    OpenAPI apiInfo() {
        return new OpenAPI().info(new Info()
                .title("Rikkaus Wealth OS API")
                .version("v1")
                .description("Backend modular monolith for Rikkaus Wealth OS"));
    }
}
```

This is the documented and stable mechanism across all springdoc 1.x/2.x/3.x lines; nothing about it changed for Boot 4.1 based on the module docs reviewed.

### 3. Test-driven snapshot (recommended publication mechanism)

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
class OpenApiContractTest {

    @Autowired MockMvc mockMvc;

    @Test
    void publishesOpenApiContract() throws Exception {
        String json = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        Path out = Path.of("openapi/openapi.json");
        Files.createDirectories(out.getParent());
        Files.writeString(out, json);
    }
}
```

Bind this in `<build><plugins><plugin>maven-surefire-plugin</plugin></plugins>` as a normal unit/slice test (or a `-IT` name run in `maven-failsafe-plugin`'s `integration-test` phase if the team wants it separated from fast unit tests) so it runs on every `mvn verify`/CI build and the output file lands at `services/api/openapi/openapi.json`, which can then be committed and diffed in PRs. This still needs the Spring context to start — with JPA + Flyway present, that means either a running Postgres reachable via `application-test.yml`/Testcontainers, or an H2/embedded profile for this one test's context. That DB requirement is not avoidable with any in-process approach that boots real `@SpringBootTest`; it is smaller in scope than the Maven-plugin option only in that failsafe/surefire already understand JUnit lifecycle and Testcontainers integration cleanly, whereas the `spring-boot-maven-plugin` `start`/`stop` goals boot the *packaged* app out-of-process with no such lifecycle hooks.

## Options compared

| Option | pom.xml requirement | Needs live DB at build time | Output location | CI behavior | Verdict |
|---|---|---|---|---|---|
| `springdoc-openapi-maven-plugin` + `spring-boot-maven-plugin` start/stop | Two plugins, `pre-integration-test`/`integration-test`/`post-integration-test` phase bindings | Yes — full app boot out-of-process, JPA+Flyway will fail startup without Postgres reachable | `target/openapi.json` (not `src`, not committed by default) | Adds real wall-clock cost (JVM boot + HTTP poll); flaky if app boot is slow/needs migrations; plugin last released 2025-05-04, predates Boot 4 GA, no explicit Boot-4 compatibility statement found | Not recommended as primary; viable later once a docker-compose/Testcontainers-backed CI DB exists and the team wants a separate verify-phase artifact |
| Test-driven snapshot (`@SpringBootTest` + MockMvc hitting `/v3/api-docs`, write to `services/api/openapi/openapi.json`) | `spring-boot-starter-test` (currently missing), optional Testcontainers | Yes, but via the same test infrastructure the team needs for any real integration test anyway (in-process, using normal JUnit/Testcontainers lifecycle) | Committed path under `services/api/openapi/`, versioned like source | Fails the build loudly if the contract drifts unexpectedly (assert-and-write, or assert against previously committed file) | **Recommended** — fits directly with the issue's other acceptance criterion of "contract/integration test conventions," reuses the same DB dependency the app already has instead of adding a second app-boot mechanism |
| First-party Spring alternative | N/A | N/A | N/A | N/A | None exists. Spring Framework/Boot itself does not generate OpenAPI; Spring REST Docs (`spring-restdocs`) generates Asciidoc/Markdown API docs from test snippets, not an OpenAPI 3 JSON/YAML contract, so it does not satisfy "OpenAPI contract" as stated in the issue. Not a substitute. |

## Configuration answers (direct)

- `springdoc.api-docs.path`: JSON contract endpoint path, default `/v3/api-docs`. Kept explicit in the recommended yaml for pinning.
- `springdoc.paths-to-match: /api/v1/**`: scopes the generated `paths` object to only the versioned API surface, keeping actuator/management endpoints and any future `/api/v2` out of the v1 contract.
- Disabling Swagger UI in production: `springdoc.swagger-ui.enabled: false`, overridden per-profile for local/dev.
- API `info` (title/version): not an `application.yml` property in any springdoc line reviewed; must be an `OpenAPI` bean as shown above. This has been the stable mechanism since springdoc 1.x and nothing in the 3.x module docs suggests a change.

## Does `spring-boot-starter-webmvc` (vs the classic `-web`) change anything for springdoc autoconfiguration

No functional change for springdoc. Spring Boot 4 renamed `spring-boot-starter-web` to `spring-boot-starter-webmvc` as part of a broader starter-modularization/naming cleanup that also disambiguates MVC from WebFlux; the old `-web` starter is deprecated but present for a transition window. springdoc's autoconfiguration keys off the presence of Spring MVC infrastructure classes (`DispatcherServlet`, `RequestMappingHandlerMapping`, etc.), which `spring-boot-starter-webmvc` still brings in — the project's pom.xml already correctly uses the new name. springdoc's own 3.1.1 POM depends on `jakarta.servlet-api` directly and does not reference either starter artifact name, so the rename is transparent to it.

## Known pitfalls (Java 25 + Boot 4.1 + springdoc 3.1.1)

1. **Spring Boot 4 native API versioning conflicts with springdoc.** A confirmed, currently open (labeled "invalid" by the maintainer, unresolved as of this research) GitHub issue reports that enabling Spring Framework 7's native `spring.mvc.apiversion` feature (header- or path-segment-based routing versions) causes both `/swagger-ui.html` and `/v3/api-docs` to return HTTP 400 with `springdoc-openapi-starter-webmvc-ui` 3.0.0 on Boot 4.x. This project's plan uses a static `/api/v1` path prefix, not Boot's dynamic versioning discriminant, so this pitfall should not apply — but it is a reason to avoid reaching for `spring.mvc.apiversion` later as a way to add a `/v2`, at least until this is resolved upstream.
2. **`-parameters` compiler flag.** `spring-boot-starter-parent` has enabled `-parameters` in the Maven compiler plugin by default since Boot 2.x, and 4.1.1 continues that (unverified for this exact patch version by direct inspection in this pass, but no changelog entry found suggesting removal). This means `@ParameterObject`-annotated DTOs and controller method parameter names resolve correctly in the generated schema without extra pom changes on Java 25, since `-parameters` is a compiler-level (not JVM-level) concern and Java 25 continues to support it unchanged.
3. **Records and Java 25 reflection.** springdoc/Jackson support Java records for request/response bodies; no record-specific incompatibility was found in the 3.1.1 changelog notes reviewed. This is an area to verify empirically once actual DTOs exist, rather than something with a documented open issue today.
4. **Plugin lag.** The Maven publication plugin (`springdoc-openapi-maven-plugin`) not having a post-Boot-4-GA release is itself a soft signal that the ecosystem's tooling around springdoc 3.x is still catching up outside the core library — reinforcing the recommendation to use the test-snapshot path rather than depend on that plugin.

## Verification commands

Run from `services/api/`:

```bash
# Confirm springdoc 3.1.1 exists and resolves against the actual Maven Central repo (authoritative, not the search UI which lagged in this research pass)
curl -sf "https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi-starter-webmvc-ui/3.1.1/springdoc-openapi-starter-webmvc-ui-3.1.1.pom" | head -5

# Confirm the version list and that 3.1.1 is Central's "latest"/"release"
curl -s "https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi-starter-webmvc-ui/maven-metadata.xml"

# Confirm springdoc 3.1.1's own build parent is spring-boot-starter-parent 4.1.0 (same Boot 4.1 line as this project's 4.1.1)
curl -s "https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi/3.1.1/springdoc-openapi-3.1.1.pom" | grep -A2 spring-boot-starter-parent

# Once added to pom.xml, resolve it into the local repo the way the project's own wrapper would
./mvnw -q dependency:get -Dartifact=org.springdoc:springdoc-openapi-starter-webmvc-ui:3.1.1

# After adding the dependency and starting the app locally against a running Postgres, confirm the endpoint:
curl -s http://localhost:8080/v3/api-docs | jq '.info, .paths | keys'
```

I ran the first three `curl` commands during this research (all returned HTTP 200 / the expected metadata; see Sources for raw output already captured). I did **not** run `./mvnw dependency:get` because doing so would touch this machine's local Maven repository/cache state beyond a pure read of remote metadata, and the pom.xml is explicitly off-limits for edits in this task — the command above is given so the implementer can run it themselves as a final resolution check before wiring the dependency into the real pom.xml.

## Risks and unknowns

- **springdoc-openapi-maven-plugin's Boot-4 status is unverified beyond its stale last-release date.** No changelog or issue explicitly says it works or fails end-to-end against Boot 4.1 packaged apps; the risk is inferred from the release-date gap plus its architectural dependence on a fully-booted app with a live DB. If the team later wants the build-plugin path instead of the test-snapshot path, spike it against a real Testcontainers-backed Postgres before committing.
- **`-parameters` default-on for Boot 4.1.1 Maven parent is asserted from long-standing Boot behavior, not confirmed by directly inspecting the 4.1.1 parent POM in this pass.** Worth a 30-second check (`./mvnw help:effective-pom | grep -A3 parameters`) before relying on it for `@ParameterObject` names.
- **No empirical run against this actual codebase was performed** (per task constraints — pom.xml and src are off-limits). All version-compatibility claims are evidence from Maven Central raw metadata and springdoc's own published POMs, which is strong (first-party, machine-readable) but does not replace an actual local build.
- **Whether the team wants Testcontainers or a docker-compose Postgres for the snapshot test's DB dependency** was out of scope for this research question and is a decision the implementation plan needs to make explicitly, since it affects CI runtime and local dev ergonomics.

## Sources

- https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi-starter-webmvc-ui/maven-metadata.xml — authoritative version list, confirms `3.1.1` is `<latest>`/`<release>`, `lastUpdated` 2026-09-06.
- https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi-starter-webmvc-ui/3.1.1/springdoc-openapi-starter-webmvc-ui-3.1.1.pom — confirms transitive deps (`springdoc-openapi-starter-webmvc-api`, `swagger-ui`, `webjars-locator-lite`, `jakarta.servlet-api` provided).
- https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi/3.1.1/springdoc-openapi-3.1.1.pom — confirms springdoc 3.1.1's build parent is `spring-boot-starter-parent` 4.1.0.
- https://repo1.maven.org/maven2/org/springdoc/springdoc-openapi-maven-plugin/maven-metadata.xml — confirms latest release is `1.5`, `lastUpdated` 2025-05-04 (pre-dates Boot 4 GA).
- https://api.github.com/repos/springdoc/springdoc-openapi/releases — GitHub Releases API, confirms `v3.1.1` (2026-09-06), `v3.1.0` (2026-08-01), `v3.0.0` (2025-11-21), `v3.0.0-RC1` (2025-11-02), corroborating the Central metadata timeline.
- https://github.com/springdoc/springdoc-openapi/issues/3163 — "HTTP 400 with Spring Boot 4 API versioning enabled," confirms the native `spring.mvc.apiversion` conflict pitfall, affected version `springdoc-openapi-starter-webmvc-ui` 3.0.0 / Boot 4.x, status open/"invalid" label, no fix documented.
- https://github.com/springdoc/springdoc-openapi-maven-plugin/blob/master/README.md — confirms the `spring-boot-maven-plugin` start/stop + `springdoc-openapi-maven-plugin` generate goal wiring and default output `${project.build.directory}/openapi.json`.
- https://springdoc.org/modules.html — module/artifact listing for the 3.x line (webmvc-api, webmvc-ui, webflux variants, scalar, mcp, bom).
- Spring Boot 4 migration coverage on the starter rename (`spring-boot-starter-web` → `spring-boot-starter-webmvc`): https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide and https://bell-sw.com/blog/how-to-migrate-a-spring-boot-3-project-to-spring-boot-4/ — both describe the starter renaming and deprecation-not-removal of the old `-web` name.

## Limitations / not covered

This research did not evaluate RFC 9457 Problem Details or correlation-ID implementation (separate acceptance criteria in issue #39, out of scope for this specific question). It also did not spike Testcontainers-vs-docker-compose for the snapshot test's Postgres dependency, or measure actual build-time cost of either publication option, since no local build against the real dependency was permitted or performed.

## Unresolved questions

1. Should the snapshot test be a fast unit-style test (`surefire`, always run) or an integration test (`failsafe`, `-IT` suffix, gated to `verify`) — this affects whether every `mvn test` needs a live Postgres.
2. Testcontainers vs. a docker-compose-managed Postgres for that test's DB dependency — not decided here, needs an explicit call before implementation.
3. Whether to commit `services/api/openapi/openapi.json` and diff it in PR review, or treat it as a generated artifact attached to CI runs only.
