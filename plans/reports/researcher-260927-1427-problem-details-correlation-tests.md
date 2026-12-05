# Research: RFC 9457 Problem Details, Correlation IDs, and Contract/Integration Test Stack for GH #39

Date: 2026-09-27
Scope: `services/api` (Spring Boot 4.1.1, Spring Framework 7, Java 25), advisory only, no files modified.

## Outcome

Spring Boot 4.1.1 gives RFC 9457 for framework-raised exceptions almost for free via
`spring.mvc.problemdetails.enabled=true` plus a `@RestControllerAdvice extends ResponseEntityExceptionHandler`,
but the project must still hand-write: domain exception classes, a `type` URI taxonomy (message-source driven,
no defaults), field-level validation error lists as a `properties` extension member, and consistent `detail`/`title`
text for its own exceptions. Recommended correlation-ID design for this pre-auth MVP: a hand-written
`OncePerRequestFilter` (not Micrometer Tracing) that accepts an inbound `X-Correlation-Id`, validates/sanitizes it
against a strict allow-list regex, generates a UUID when absent or invalid, puts it in MDC, echoes it on the
response, clears MDC in `finally`, and exposes it as a `correlationId` extension member on every `ProblemDetail`
body. The exact test dependency block (versions confirmed against the Spring Boot 4.1.1 BOM POM on Maven Central)
is below; Testcontainers' version is fully BOM-managed via an imported `testcontainers-bom`. Docker Desktop is
installed and its daemon answered `docker version` successfully on this machine, so Testcontainers-based
integration tests will run. I could not execute `./mvnw` on this machine (no JRE/JDK is installed — `java -version`
and `/usr/libexec/java_home` both report "Unable to locate a Java Runtime"), so `dependency:tree` / actual build
verification is unverified here; version claims instead come from reading the published Boot 4.1.1 BOM POM
directly from Maven Central, which is authoritative for what `pom.xml` will resolve once a JDK 25 is installed.

---

## 1. RFC 9457 Problem Details on Spring Boot 4.1 / Spring Framework 7

### What is free vs hand-written

Confirmed from the Spring Framework reference ("Error Responses", `mvc-ann-rest-exceptions.html`) and Spring Boot
docs:

- **Free once `spring.mvc.problemdetails.enabled=true` is set**: Spring Boot autoconfigures rendering of
  `ProblemDetail` bodies (`application/problem+json`) for every built-in Spring MVC exception that implements
  `ErrorResponse` — all Spring MVC exceptions do. This covers, with HTTP status: `MethodArgumentNotValidException`
  and `HandlerMethodValidationException` (400, bean-validation failures), `HttpMessageNotReadableException` (400,
  malformed JSON), `MissingServletRequestParameterException`/`MissingRequestHeaderException`/`TypeMismatchException`
  (400), `NoHandlerFoundException`/`NoResourceFoundException` (404), `HttpRequestMethodNotSupportedException` (405),
  `HttpMediaTypeNotSupportedException` (415), `HttpMediaTypeNotAcceptableException` (406),
  `ConversionNotSupportedException`/`HttpMessageNotWritableException` (500), `AsyncRequestTimeoutException` (408).
  This is the exact status/exception table in the Spring Framework 7 reference doc; nothing here changed shape
  between Boot 3.x and Boot 4.1 — the mechanism (`ResponseEntityExceptionHandler` + `ErrorResponse`) has existed
  since Spring Framework 6 / Boot 3.0. What *did* change is the base package of some web classes with the
  Boot 4 / Framework 7 Jakarta/webmvc restructuring, so blog code from Boot 3.0–3.2 that imports old package paths
  for MVC exception types may not compile as-is on 4.1 — always re-check imports against the Framework 7 Javadoc,
  not assume 3.x snippets paste in unchanged.
- **Automatic**: `instance` is set from the current request URL path when not already set on the `ProblemDetail`.
- **NOT automatic, must be hand-written**:
  - `type` and `title` are resolved via a `MessageSource` lookup pattern
    (`problemDetail.type.<fully-qualified-exception-class-name>`, `problemDetail.title.<...>`); if no message
    bundle entry exists, `type` defaults to `about:blank` and `title` to the HTTP reason phrase. The project's
    URI taxonomy (e.g. `https://api.rikkaus.dev/problems/validation-error`) requires either message-source entries
    per exception class or setting `type`/`title` explicitly in each `@ExceptionHandler`.
  - Domain/business exceptions (e.g. "asset not found", "duplicate settings key") are never auto-mapped — the
    project must define its own exception hierarchy and either implement `ErrorResponse` directly, extend
    `ErrorResponseException`, or catch them in a `@RestControllerAdvice extends ResponseEntityExceptionHandler`
    and build/return a `ProblemDetail` there.
  - Field-level validation error lists (which field failed, which constraint) are not put on `ProblemDetail` by
    default — Spring's autoconfigured handling of `MethodArgumentNotValidException` returns a generic `detail`
    string; a per-field `errors` array must be added manually as an extension member via
    `problemDetail.setProperty("errors", List<FieldError>)` inside an overridden
    `handleMethodArgumentNotValid(...)` in the `ResponseEntityExceptionHandler` subclass.
  - Any extension member (`correlationId`, `errors`, a stable internal `errorCode`) must be added via
    `ProblemDetail.setProperty(name, value)`, which Boot's Jackson `ProblemDetailJacksonMixin` serializes as
    top-level JSON properties alongside the RFC 9457 standard fields.

### Serialization / content type

Confirmed: Jackson's JSON/XML codecs register `application/problem+json` / `application/problem+xml` as the
producible media types for `ProblemDetail`, so content negotiation favors it automatically for any endpoint or
handler returning `ProblemDetail`/`ErrorResponse`; no extra `HttpMessageConverter` configuration is required.

### Actuator and filter-level exceptions — practical gap

- Actuator's own endpoints (`/actuator/health`, etc.) are not routed through `ResponseEntityExceptionHandler`;
  they use their own `EndpointMediaTypes`/`WebEndpointResponse` machinery, and errors from actuator handlers are
  not guaranteed to come back as `application/problem+json` bodies purely from `spring.mvc.problemdetails.enabled`.
  This is a known rough edge tracked upstream (spring-projects/spring-boot#48392, "BasicErrorController should
  align with `spring.mvc.problemdetails.enabled`") — as of Boot 4.1.1 there is still a documented inconsistency
  between `BasicErrorController`'s legacy `/error` fallback path and the `ResponseEntityExceptionHandler` path;
  treat any error reaching the servlet container's default `/error` mapping (e.g. an exception thrown from a
  `Filter` before `DispatcherServlet` even runs) as **not** automatically RFC 9457-shaped unless the project also
  customizes `server.error` handling or wraps such filters to catch and convert exceptions themselves. This is
  unverified beyond the linked GitHub issue and Spring Boot's own error-handling docs; if filter-level errors
  matter for MVP0 (they will, since a correlation-ID filter and any future auth filter both run pre-dispatch),
  plan to add a small explicit try/catch in the filter that renders a Problem Details JSON body directly, rather
  than relying on the global handler to see it.

### Recommended handler skeleton

```java
package com.rikkaus.wealth.shared.web;

import org.springframework.context.MessageSource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final String PROBLEM_BASE = "https://api.rikkaus.dev/problems/";

    @ExceptionHandler(AssetNotFoundException.class)
    public ResponseEntity<Object> handleAssetNotFound(AssetNotFoundException ex, WebRequest request) {
        ProblemDetail body = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        body.setType(java.net.URI.create(PROBLEM_BASE + "asset-not-found"));
        body.setTitle("Asset not found");
        body.setProperty("correlationId", org.slf4j.MDC.get("correlationId"));
        return handleExceptionInternal(ex, body, new HttpHeaders(), HttpStatus.NOT_FOUND, request);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            org.springframework.web.bind.MethodArgumentNotValidException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        ProblemDetail body = ex.getBody();
        body.setType(java.net.URI.create(PROBLEM_BASE + "validation-error"));
        body.setProperty("errors", ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> java.util.Map.of("field", fe.getField(), "message", fe.getDefaultMessage()))
                .toList());
        body.setProperty("correlationId", org.slf4j.MDC.get("correlationId"));
        return handleExceptionInternal(ex, body, headers, status, request);
    }
}
```

```yaml
spring:
  mvc:
    problemdetails:
      enabled: true
```

---

## 2. Correlation IDs

### Option A — Micrometer Tracing (`micrometer-tracing-bridge-brave` or `-otel`)

- Dependencies: `spring-boot-starter-actuator` (already present) plus a tracer bridge
  (`io.micrometer:micrometer-tracing-bridge-brave` or `...-otel`), and typically an exporter
  (`spring-boot-starter-zipkin` or an OTLP starter) if traces are shipped anywhere.
- Confirmed from `docs.spring.io/spring-boot/reference/actuator/tracing.html`: once tracing is on the classpath,
  Boot logs a correlation ID built from `traceId`/`spanId` MDC values automatically, using the default pattern
  `logging.pattern.correlation` (customizable, e.g. `[${spring.application.name:},%X{traceId:-},%X{spanId:-}] `).
  This is populated by Micrometer's automatic MDC bridging — no manual filter code needed for the log line itself.
- Interaction with Problem Details: `traceId`/`spanId` are *not* automatically added to the `ProblemDetail` body;
  they would need the same manual `setProperty("traceId", ...)` step as any other extension member, reading from
  `MDC.get("traceId")` (Micrometer populates MDC, so this read works once tracing is active).
- Async/thread-cleanup: Micrometer Tracing propagates context automatically only through Spring-managed async
  paths that use its instrumented `TaskDecorator`/`ContextPropagation` support (e.g. Boot's auto-configured
  `RestClient.Builder`/`WebClient.Builder`/`RestTemplateBuilder`); a manually constructed `RestTemplate` or a raw
  `ExecutorService` will silently lose propagation — this is explicitly called out in the Spring Boot tracing docs
  ("Creating these clients manually without the builders will prevent automatic trace propagation").
- Cost/complexity for this MVP: adds a tracer dependency, a propagation format decision (B3 vs W3C `traceparent`),
  and — if no backend (Zipkin/Tempo/Jaeger) is deployed yet — the trace IDs exist only in logs with no exporter
  benefit, i.e. paying tracing-library weight for what is functionally just a random ID in MDC.

### Option B — hand-written `OncePerRequestFilter` (recommended for MVP0)

- No new dependency; `OncePerRequestFilter` ships in `spring-web`, already transitively present via
  `spring-boot-starter-webmvc`.
- Design:

```java
package com.rikkaus.wealth.shared.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.util.UUID;
import java.util.regex.Pattern;

@Component
public class CorrelationIdFilter extends OncePerRequestFilter {

    public static final String HEADER = "X-Correlation-Id";
    public static final String MDC_KEY = "correlationId";

    // Allow-list: ASCII letters, digits, hyphen, 8-64 chars. Rejects CRLF, control chars, and
    // anything long enough to bloat log lines or be used for header/log injection.
    private static final Pattern SAFE_ID = Pattern.compile("^[a-zA-Z0-9-]{8,64}$");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                     FilterChain filterChain) throws java.io.IOException, jakarta.servlet.ServletException {
        String inbound = request.getHeader(HEADER);
        String correlationId = (inbound != null && SAFE_ID.matcher(inbound).matches())
                ? inbound
                : UUID.randomUUID().toString();
        try {
            MDC.put(MDC_KEY, correlationId);
            response.setHeader(HEADER, correlationId);
            filterChain.doFilter(request, response);
        } finally {
            MDC.remove(MDC_KEY);
        }
    }
}
```

```yaml
logging:
  pattern:
    console: "%d{ISO8601} [%X{correlationId:-}] %-5level %logger{36} - %msg%n"
```

- Same `ApiExceptionHandler` snippet above reads `MDC.get("correlationId")` and sets it as a `ProblemDetail`
  extension member — this is the recommended place for it, since RFC 9457 explicitly allows arbitrary extension
  members and clients then get the same ID that is in the server logs, closing the debug loop without needing a
  tracing backend.
- Thread-cleanup/async pitfalls: identical failure mode to Option A — if the request handler dispatches work to
  a raw `@Async` method or a manually created thread pool, MDC does not propagate unless the executor is wrapped
  (e.g. `TaskDecorator` that copies `MDC.getCopyOfContextMap()` into the child thread and clears it after). Since
  the project has no async endpoints yet, this is a forward-looking note, not an immediate gap. The `finally`
  block above is essential — omitting it causes MDC values to leak across pooled Tomcat request-handling threads
  onto unrelated requests, corrupting log correlation for other traffic.

### Security note — inbound header trust (decision made)

Accepting a client-supplied correlation ID **is** a real risk in two ways: (1) log injection, if the value is
put into log output unsanitized and contains newlines/control characters or extremely long strings, and
(2) correlation spoofing, where a malicious caller could hand-craft an ID matching another legitimate request to
make log analysis conflate the two, or to inject markup if the ID is ever reflected into an HTML surface.
Decision: sanitize on input with a strict allow-list regex (`^[a-zA-Z0-9-]{8,64}$` as above) before it ever
reaches MDC or the response header; reject (fall back to generating a fresh UUID) rather than trying to escape a
malformed value. Do not reflect the client's raw header value into any log line without passing through this
same validator — SLF4J/Logback do not sanitize MDC values for you. This one-line regex check is materially
cheaper than adding a tracing dependency purely to get a validated correlation ID, which is the main reason
Option B is the MVP0 recommendation over Option A. Revisit Option A once there is an actual distributed-tracing
backend to justify the dependency weight (i.e., once the service topology grows past a single API service talking
directly to Postgres).

---

## 3. Contract and integration test conventions

### Confirmed exact versions (read directly from `spring-boot-dependencies-4.1.1.pom` on Maven Central,
`https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-dependencies/4.1.1/spring-boot-dependencies-4.1.1.pom`)

| Managed property | Version | BOM-managed? |
|---|---|---|
| `junit-jupiter.version` | 6.0.3 | yes |
| `assertj.version` | 3.27.7 | yes |
| `mockito.version` | 5.23.0 | yes |
| `byte-buddy.version` | 1.18.11 | yes |
| `testcontainers.version` | 2.0.5 | yes — imported as `org.testcontainers:testcontainers-bom:2.0.5` (type `pom`, scope `import`) inside `spring-boot-dependencies`, so any `org.testcontainers:*` artifact (including `org.testcontainers:postgresql`) resolves without an explicit `<version>` in the project pom |
| `awaitility.version` | 4.3.0 | yes (bonus, not requested but confirmed present) |

`archunit-junit5`, `jacoco-maven-plugin`, and `spotless-maven-plugin` are **not** in the Spring Boot BOM at all
(confirmed by `grep -i "archunit\|jacoco\|spotless"` against the downloaded POM returning zero matches) — these
are third-party tools with their own release cadence and must carry an explicit `<version>` in the project pom.
Current latest releases, confirmed against each artifact's `maven-metadata.xml` on Maven Central on 2026-09-27:
`com.tngtech.archunit:archunit-junit5:1.5.1`, `org.jacoco:jacoco-maven-plugin:0.8.15`,
`com.diffplug.spotless:spotless-maven-plugin:3.10.3`. These three should be pinned explicitly since nothing
manages them for the project.

### Copy-ready dependency block

```xml
<dependencies>
    <!-- existing runtime deps unchanged -->

    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-testcontainers</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.testcontainers</groupId>
        <artifactId>junit-jupiter</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>org.testcontainers</groupId>
        <artifactId>postgresql</artifactId>
        <scope>test</scope>
    </dependency>
    <dependency>
        <groupId>com.tngtech.archunit</groupId>
        <artifactId>archunit-junit5</artifactId>
        <version>1.5.1</version>
        <scope>test</scope>
    </dependency>
</dependencies>

<build>
    <plugins>
        <plugin>
            <groupId>org.jacoco</groupId>
            <artifactId>jacoco-maven-plugin</artifactId>
            <version>0.8.15</version>
            <executions>
                <execution>
                    <goals><goal>prepare-agent</goal></goals>
                </execution>
                <execution>
                    <id>report</id>
                    <phase>test</phase>
                    <goals><goal>report</goal></goals>
                </execution>
            </executions>
        </plugin>
        <plugin>
            <groupId>com.diffplug.spotless</groupId>
            <artifactId>spotless-maven-plugin</artifactId>
            <version>3.10.3</version>
        </plugin>
    </plugins>
</build>
```

`spring-boot-starter-test` pulls in JUnit Jupiter 6.0.3, AssertJ 3.27.7, and Mockito 5.23.0 (with byte-buddy
1.18.11 as Mockito's inline-mock-maker dependency) transitively — none of these need explicit versions since the
parent `spring-boot-starter-parent:4.1.1` supplies the BOM.

### `@ServiceConnection` + Testcontainers Postgres

```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class AssetControllerIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:17-alpine");

    @Autowired
    TestRestTemplate restTemplate;

    // test methods
}
```

`@ServiceConnection` (from `spring-boot-testcontainers`) auto-configures `spring.datasource.url/username/password`
from the running container — no manual `@DynamicPropertySource` needed. Flyway runs automatically against the
container on context startup because `spring.jpa.hibernate.ddl-auto=validate` combined with Flyway's
auto-configuration applies `V1__baseline.sql` (and any later migrations) to the Testcontainers-provided database
before Hibernate validates the schema, exactly as it would against a real Postgres instance — this is the
documented purpose of `@ServiceConnection`, letting the full Flyway + JPA + Postgres wiring exercise the same
code path used in production, not a mocked substitute.

### Docker requirement — verified on this machine

Testcontainers requires a reachable Docker (or Podman/Testcontainers-Cloud-compatible) daemon; without one, any
test annotated `@Testcontainers`/`@Container` fails fast at container startup with a
`ContainerLaunchException`/`IllegalStateException` ("Could not find a valid Docker environment"), and the whole
test class using it will not run. On this machine, `docker version` returned successfully:

```
Client: Docker Desktop, Version 27.3.1, API version 1.47
Server: Docker Desktop 4.36.0 (175267), Engine 27.3.1
```

Exit code 0. Docker Desktop is installed and its daemon is reachable, so Testcontainers-based integration tests
will run locally on this machine without extra setup. CI runners should still confirm the same (`docker version`
as a pre-flight step in the pipeline), since this finding is local-machine-only.

### Asserting `ProblemDetail` in a slice test

```java
@WebMvcTest(AssetController.class)
@Import(ApiExceptionHandler.class)
class AssetControllerWebMvcTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean AssetService assetService;

    @Test
    void returnsProblemDetailWhenAssetMissing() throws Exception {
        given(assetService.findById("missing")).willThrow(new AssetNotFoundException("missing"));

        mockMvc.perform(get("/api/v1/assets/missing"))
            .andExpect(status().isNotFound())
            .andExpect(content().contentType("application/problem+json"))
            .andExpect(jsonPath("$.type").value("https://api.rikkaus.dev/problems/asset-not-found"))
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.correlationId").exists());
    }
}
```

Note `@MockitoBean` (Boot 4.x annotation) rather than the deprecated `@MockBean` — `@MockBean` was removed in
recent Boot 4 lines per Framework 7's test-annotation cleanup; unverified for the exact removal version, so check
`spring-boot-test` Javadoc for 4.1.1 before writing this test for real, but treat `@MockitoBean` as the safe
default going forward for any new test in this codebase.

### Mockito / byte-buddy on Java 25

Confirmed general mechanism (not specific to 25, applies from Java 21 onward per JEP 451 and Mockito's own
release notes): Mockito's inline mock maker self-attaches a Java agent at runtime via the Instrumentation API,
which triggers a JVM warning ("a restricted method in java.lang.instrument.Instrumentation has been called by a
dynamically-loaded agent") starting Java 21, escalating toward outright refusal in a future JDK unless the agent
is loaded up front via `-javaagent` (Mockito ships a `mockito-core` "agent" jar usable this way) or the JVM is
started with `-XX:+EnableDynamicAgentLoading`. Since Boot 4.1.1 manages Mockito 5.23.0 and byte-buddy 1.18.11
(both recent releases explicitly targeting support for current JDKs), the warning is cosmetic on Java 25 today,
but it is worth pre-empting for CI log cleanliness by adding the Mockito agent as a `-javaagent` via the
surefire/failsafe plugin argLine rather than waiting for a future JDK to break silent self-attach. This is
unverified against Java 25 specifically (I could not run the test suite on this machine due to the missing JDK)
— confirm by running `mvn test` once a JDK 25 is installed and checking stderr for the agent warning.

### Snapshotting `/v3/api-docs`

Boot's OpenAPI generation is not built in — it requires `springdoc-openapi-starter-webmvc-ui` (not currently a
dependency and out of scope for this research task since it wasn't part of the current pom). Once present, a
test can fetch `/v3/api-docs` via `MockMvc`/`RestAssured`, and either (a) assert byte-for-byte equality against a
committed `docs/openapi.json` (failing the build on any undocumented drift), or (b) write the fetched body to that
committed file when a `-Dupdate-contract=true` flag is passed, so contract updates are an explicit, reviewable
step rather than silent regeneration. This pattern is a common convention (e.g. "consumer-driven contract" style
snapshot testing) but is not part of Spring's own documentation — flagging it as a recommended pattern, not a
framework feature, since it wasn't independently verified against an official source.

---

## Risks and unknowns

- **No JDK on this machine.** `java -version` and `/usr/libexec/java_home -V` both report no runtime found, so
  `./mvnw dependency:tree`, `./mvnw test`, and any build-time verification of the dependency block above could
  not be executed. All version numbers instead come from reading the actual `spring-boot-dependencies-4.1.1.pom`
  and each tool's `maven-metadata.xml` directly from Maven Central (commands and greps shown above), which is
  authoritative for what will resolve, but the actual Maven resolution/build has not been run end-to-end. Install
  a JDK 25 and run `./mvnw -q dependency:tree` before finalizing the pom edit.
- **Actuator error-format inconsistency** (spring-projects/spring-boot#48392) is an open upstream issue as of
  Boot 4.1.1; if actuator or filter-level errors need to be RFC 9457-shaped too, that requires extra explicit
  handling beyond `spring.mvc.problemdetails.enabled=true` — treat as a known gap rather than an oversight if
  discovered later.
- **`@MockBean` vs `@MockitoBean`**: flagged the newer annotation as the safe default but did not verify the
  exact Boot/Framework version where `@MockBean` was deprecated/removed; confirm against the Boot 4.1.1 Javadoc
  before writing tests.
- **Mockito agent warning on Java 25** specifically was not empirically observed (no JDK available to run tests
  here); the JEP 451 mechanism is confirmed for Java 21+ generally, extrapolated to 25.
- Did not research springdoc-openapi version/config since it is not currently a project dependency and was
  outside the three numbered questions; flag separately if `/v3/api-docs` snapshotting is adopted, since it
  requires adding that dependency first.

## Sources

- Spring Framework reference, Error Responses: https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html
- `ResponseEntityExceptionHandler` Javadoc (Spring Framework 7.0.8): https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/mvc/method/annotation/ResponseEntityExceptionHandler.html
- Spring Boot Actuator Tracing reference: https://docs.spring.io/spring-boot/reference/actuator/tracing.html
- Spring Boot issue tracking Actuator/problem-details inconsistency: https://github.com/spring-projects/spring-boot/issues/48392
- Spring Boot dependencies BOM POM (source of truth for versions): https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-dependencies/4.1.1/spring-boot-dependencies-4.1.1.pom
- ArchUnit Maven Central metadata: https://repo1.maven.org/maven2/com/tngtech/archunit/archunit-junit5/maven-metadata.xml
- JaCoCo Maven Central metadata: https://repo1.maven.org/maven2/org/jacoco/jacoco-maven-plugin/maven-metadata.xml
- Spotless Maven Central metadata: https://repo1.maven.org/maven2/com/diffplug/spotless/spotless-maven-plugin/maven-metadata.xml
- Mockito/byte-buddy Java 21+ dynamic agent loading discussion: https://rieckpil.de/how-to-configure-mockito-agent-for-java-21-without-warning/ and https://groups.google.com/g/mockito/c/psRyztIa5mY
- RFC 9457 itself (Problem Details for HTTP APIs): https://www.rfc-editor.org/rfc/rfc9457
- Local verification: `docker version` executed on this machine (2026-09-27), exit code 0, output captured above.
- Local verification attempted and failed: `java -version`, `/usr/libexec/java_home -V`, `./mvnw ...` — all report no JRE/JDK installed.
