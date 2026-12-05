package com.rikkaus.wealth.support;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.identity.google.GoogleIdentity;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * Shared black-box helpers for the membership and admin-portal integration tests.
 *
 * <p>Everything goes through HTTP except fixture setup that has no endpoint of its own — a pending
 * invitation created by nobody, a forced state for a "last admin" check — which is written with SQL so the
 * test does not depend on the admin API it may be testing. Assertions about stored state (audit rows,
 * consent rows) read the tables directly, because those rows are the deliverable.
 *
 * <p>Every email is fake and unique per call; the bootstrap list in {@code application-test.yml} holds only
 * {@code @example.com} addresses.
 */
public abstract class MembershipIntegrationTest extends AbstractPostgresIntegrationTest {

    /** In {@code rikkaus.membership.bootstrap-admin-emails} of the test profile, mixed case on purpose. */
    protected static final String BOOTSTRAP_EMAIL = "bootstrap.admin@example.com";

    protected static final String SECOND_BOOTSTRAP_EMAIL = "ops.lead@example.com";

    /** Must be in {@code rikkaus.auth.google.redirect-uris} of the test profile. */
    protected static final String ADMIN_REDIRECT_URI = "http://localhost:8081/admin/auth/callback";

    @Autowired protected TestRestTemplate restTemplate;
    @Autowired protected StubGoogleIdentityProvider googleStub;
    @Autowired protected AdjustableClock clock;
    @Autowired protected JdbcTemplate jdbc;
    @Autowired protected ObjectMapper objectMapper;

    @AfterEach
    void resetClock() {
        clock.reset();
    }

    // ---------------------------------------------------------------- identities and sign-in

    protected static String uniqueEmail(String prefix) {
        return prefix + "." + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
    }

    protected static String uniqueSubject() {
        return "google-subject-" + UUID.randomUUID();
    }

    protected GoogleIdentity identity(String subject, String email, boolean verified) {
        return new GoogleIdentity(subject, email, verified, "Nguyễn Minh Anh", clock.instant());
    }

    protected ResponseEntity<String> googleSignIn(GoogleIdentity identity) {
        googleStub.willReturn(identity);
        return post(
                "/api/v1/auth/google",
                null,
                Map.of(
                        "authorizationCode", StubGoogleIdentityProvider.ANY_CODE,
                        "codeVerifier", StubGoogleIdentityProvider.ANY_VERIFIER,
                        "redirectUri", StubGoogleIdentityProvider.ALLOWED_REDIRECT_URI));
    }

    protected ResponseEntity<String> adminGoogleSignIn(GoogleIdentity identity) {
        googleStub.willReturn(identity);
        return post(
                "/api/v1/auth/admin/google",
                null,
                Map.of(
                        "authorizationCode", StubGoogleIdentityProvider.ANY_CODE,
                        "codeVerifier", StubGoogleIdentityProvider.ANY_VERIFIER,
                        "redirectUri", ADMIN_REDIRECT_URI));
    }

    /** A pending invitation nobody in particular created, as fixture data. */
    protected void invite(String email, String plan) {
        jdbc.update(
                "INSERT INTO wealth.invitations (id, email_normalized, plan, status, created_at) "
                        + "VALUES (?, lower(?), ?, 'PENDING', now())",
                UUID.randomUUID(),
                email,
                plan);
    }

    /** An invited member who has signed in and accepted the invitation, consenting or not. */
    protected Member signInMember(String plan, boolean consent) {
        String email = uniqueEmail("member");
        invite(email, plan);
        String subject = uniqueSubject();
        ResponseEntity<String> signIn = googleSignIn(identity(subject, email, true));
        assertThat(signIn.getStatusCode().value()).as(signIn.getBody()).isEqualTo(200);
        JsonNode body = json(signIn);
        Member member =
                new Member(
                        UUID.fromString(body.get("user").get("id").asString()),
                        email,
                        subject,
                        body.get("accessToken").asString(),
                        body.get("refreshToken").asString());
        ResponseEntity<String> accepted =
                post(
                        "/api/v1/me/invitation-acceptance",
                        member.accessToken(),
                        Map.of("supportAccessConsent", consent));
        assertThat(accepted.getStatusCode().value()).as(accepted.getBody()).isEqualTo(200);
        return member;
    }

    /** A bootstrap Admin with both a member session and an admin session. */
    protected Admin signInAdmin() {
        String subject = uniqueSubject();
        ResponseEntity<String> member = googleSignIn(identity(subject, BOOTSTRAP_EMAIL, true));
        assertThat(member.getStatusCode().value()).as(member.getBody()).isEqualTo(200);
        JsonNode memberBody = json(member);
        // A bootstrap Admin has no invitation, so their member session passes the welcome screen like
        // anyone else's before it reaches member routes.
        if (!memberBody.get("user").get("invitationAccepted").asBoolean()) {
            ResponseEntity<String> accepted =
                    post(
                            "/api/v1/me/invitation-acceptance",
                            memberBody.get("accessToken").asString(),
                            java.util.Map.of("supportAccessConsent", false));
            assertThat(accepted.getStatusCode().value()).as(accepted.getBody()).isEqualTo(200);
        }
        ResponseEntity<String> admin = adminGoogleSignIn(identity(subject, BOOTSTRAP_EMAIL, true));
        assertThat(admin.getStatusCode().value()).as(admin.getBody()).isEqualTo(200);
        return new Admin(
                UUID.fromString(memberBody.get("user").get("id").asString()),
                subject,
                memberBody.get("accessToken").asString(),
                json(admin).get("accessToken").asString());
    }

    // ---------------------------------------------------------------- HTTP

    protected ResponseEntity<String> get(String path, String bearer) {
        return exchange(HttpMethod.GET, path, bearer, null);
    }

    protected ResponseEntity<String> post(String path, String bearer, Object body) {
        return exchange(HttpMethod.POST, path, bearer, body);
    }

    /** A GET whose path is sent exactly as written, percent-escapes included, never re-encoded. */
    protected ResponseEntity<String> getRaw(String path, String bearer) {
        HttpHeaders headers = new HttpHeaders();
        if (bearer != null) {
            headers.setBearerAuth(bearer);
        }
        return restTemplate.exchange(
                java.net.URI.create(restTemplate.getRootUri() + path),
                HttpMethod.GET,
                new HttpEntity<>(headers),
                String.class);
    }

    protected ResponseEntity<String> exchange(
            HttpMethod method, String path, String bearer, Object body) {
        HttpHeaders headers = new HttpHeaders();
        if (bearer != null) {
            headers.setBearerAuth(bearer);
        }
        if (body != null) {
            headers.setContentType(MediaType.APPLICATION_JSON);
        }
        String payload = body == null ? null : objectMapper.writeValueAsString(body);
        return restTemplate.exchange(path, method, new HttpEntity<>(payload, headers), String.class);
    }

    protected JsonNode json(ResponseEntity<String> response) {
        return objectMapper.readTree(response.getBody());
    }

    protected void assertProblem(ResponseEntity<String> response, int status, String code) {
        assertThat(response.getStatusCode().value()).as(response.getBody()).isEqualTo(status);
        assertThat(response.getHeaders().getContentType()).isEqualTo(MediaType.APPLICATION_PROBLEM_JSON);
        assertThat(json(response).get("type").asString()).isEqualTo("urn:rikkaus:problem:" + code);
    }

    /** The members that differ between any two requests by design. */
    protected JsonNode withoutRequestSpecificMembers(ResponseEntity<String> response) {
        return ((ObjectNode) json(response)).without(List.of("instance", "correlationId"));
    }

    // ---------------------------------------------------------------- stored state

    protected int auditCount(String type, UUID subject) {
        Integer count =
                jdbc.queryForObject(
                        "SELECT count(*) FROM wealth.audit_events WHERE type = ? AND subject_user_id = ?",
                        Integer.class,
                        type,
                        subject);
        return count == null ? 0 : count;
    }

    protected int auditCountForSession(String type, UUID impersonationSessionId) {
        Integer count =
                jdbc.queryForObject(
                        "SELECT count(*) FROM wealth.audit_events WHERE type = ? AND impersonation_session_id = ?",
                        Integer.class,
                        type,
                        impersonationSessionId);
        return count == null ? 0 : count;
    }

    /**
     * Waits until a support session has at least {@code expected} audit rows of a type, for up to five seconds.
     *
     * <p>The authentication filter writes a support-session request's audit row in its {@code finally} block,
     * after the response has been decided. A refused write's 403 is flushed before that block runs, so the
     * client can see the response before the row is committed; reading the table straight after the last
     * request then races the insert. Real time is used, not the application clock, because the wait is for the
     * insert, not for any rule the clock decides.
     */
    protected void awaitAuditRowsForSession(String type, UUID impersonationSessionId, int expected) {
        long deadline = System.nanoTime() + java.time.Duration.ofSeconds(5).toNanos();
        while (auditCountForSession(type, impersonationSessionId) < expected && System.nanoTime() < deadline) {
            try {
                Thread.sleep(25);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    protected Map<String, Object> userRow(UUID id) {
        return jdbc.queryForMap("SELECT * FROM wealth.users WHERE id = ?", id);
    }

    protected Instant now() {
        return clock.instant();
    }

    /** A signed-in, invitation-accepted member. */
    protected record Member(
            UUID id, String email, String subject, String accessToken, String refreshToken) {}

    /** An Admin: their account id, Google subject, member-audience token and admin-audience token. */
    protected record Admin(UUID id, String subject, String memberToken, String adminToken) {}
}
