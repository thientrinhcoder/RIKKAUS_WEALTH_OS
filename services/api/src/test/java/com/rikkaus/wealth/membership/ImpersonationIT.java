package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.JsonNode;

/** Read-only, consent-gated, time-boxed impersonation with one audit row per request. */
class ImpersonationIT extends MembershipIntegrationTest {

    @org.springframework.beans.factory.annotation.Autowired
    private com.rikkaus.wealth.membership.application.ImpersonationService impersonations;

    private static final String REASON = "Kiểm tra số dư USD hiển thị sai";

    @Test
    void startingRequiresAReasonConsentAnActiveMemberAndSomeoneElse() {
        Admin admin = signInAdmin();
        Member consenting = signInMember("FREE", true);
        Member declined = signInMember("FREE", false);

        assertProblem(start(admin, consenting.id(), Map.of()), 400, "validation-failed");
        assertProblem(start(admin, consenting.id(), Map.of("reason", "abc")), 400, "validation-failed");
        assertProblem(start(admin, consenting.id(), Map.of("reason", "x".repeat(501))), 400, "validation-failed");
        assertProblem(start(admin, declined.id(), Map.of("reason", REASON)), 409, "support-access-not-consented");
        assertProblem(start(admin, admin.id(), Map.of("reason", REASON)), 409, "admin-self-change");
        assertProblem(start(admin, UUID.randomUUID(), Map.of("reason", REASON)), 404, "not-found");

        exchange(HttpMethod.PATCH, "/api/v1/admin/members/" + consenting.id(), admin.adminToken(), Map.of("status", "SUSPENDED"));
        assertProblem(start(admin, consenting.id(), Map.of("reason", REASON)), 409, "member-suspended");
    }

    @Test
    void theTokenNamesTheMemberAsSubjectAndTheAdminAsActor() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);

        ResponseEntity<String> started = start(admin, member.id(), Map.of("reason", REASON));

        assertThat(started.getStatusCode().value()).as(started.getBody()).isEqualTo(201);
        JsonNode body = json(started);
        assertThat(body.get("readOnly").asBoolean()).isTrue();
        assertThat(body.get("member").get("id").asString()).isEqualTo(member.id().toString());
        assertThat(body.get("expiresInSeconds").asLong()).isLessThanOrEqualTo(1800);
        JsonNode claims = claimsOf(body.get("accessToken").asString());
        assertThat(claims.get("sub").asString()).isEqualTo(member.id().toString());
        assertThat(claims.get("act").get("sub").asString()).isEqualTo(admin.id().toString());
        assertThat(claims.get("aud").toString()).contains("member");
        assertThat(claims.get("imp").asString()).isEqualTo(body.get("sessionId").asString());
        assertThat(claims.get("exp").asLong() - claims.get("iat").asLong()).isLessThanOrEqualTo(1800);
        assertThat(
                        jdbc.queryForObject(
                                "SELECT reason FROM wealth.impersonation_sessions WHERE id = ?",
                                String.class,
                                UUID.fromString(body.get("sessionId").asString())))
                .isEqualTo(REASON);
        assertThat(auditCount("IMPERSONATION_STARTED", member.id())).isEqualTo(1);
    }

    @Test
    void readsPassWritesAreRefusedAndEveryRequestIsAudited() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        JsonNode started = json(start(admin, member.id(), Map.of("reason", REASON)));
        String token = started.get("accessToken").asString();
        UUID sessionId = UUID.fromString(started.get("sessionId").asString());

        assertThat(get("/api/v1/profile", token).getStatusCode().value()).isEqualTo(200);
        assertThat(get("/api/v1/assets?q=so-tiet-kiem-bi-mat", token).getStatusCode().value()).isEqualTo(200);
        assertThat(get("/api/v1/me/support-access", token).getStatusCode().value()).isEqualTo(200);
        assertProblem(exchange(HttpMethod.PUT, "/api/v1/profile", token, Map.of("displayName", "Đổi tên")), 403, "impersonation-read-only");
        assertProblem(exchange(HttpMethod.POST, "/api/v1/assets", token, Map.of("name", "Vàng SJC")), 403, "impersonation-read-only");
        assertProblem(exchange(HttpMethod.PATCH, "/api/v1/assets/" + UUID.randomUUID(), token, Map.of()), 403, "impersonation-read-only");
        assertProblem(exchange(HttpMethod.DELETE, "/api/v1/assets/" + UUID.randomUUID(), token, null), 403, "impersonation-read-only");
        assertProblem(
                exchange(HttpMethod.PUT, "/api/v1/me/support-access/consent", token, Map.of("granted", false)),
                403,
                "impersonation-read-only");

        awaitAuditRowsForSession("IMPERSONATION_REQUEST", sessionId, 8);
        List<Map<String, Object>> rows =
                jdbc.queryForList(
                        "SELECT actor_user_id, subject_user_id, http_method, path_template, outcome_status "
                                + "FROM wealth.audit_events WHERE type = 'IMPERSONATION_REQUEST' "
                                + "AND impersonation_session_id = ? ORDER BY occurred_at, id",
                        sessionId);
        assertThat(rows).hasSize(8);
        assertThat(rows).allSatisfy(row -> {
            assertThat(row.get("actor_user_id")).isEqualTo(admin.id());
            assertThat(row.get("subject_user_id")).isEqualTo(member.id());
            assertThat((String) row.get("path_template")).doesNotContain("?").doesNotContain("so-tiet-kiem");
        });
        assertThat(rows.stream().map(r -> r.get("path_template")))
                .contains("/api/v1/profile", "/api/v1/assets", "/api/v1/assets/{assetId}", "/api/v1/me/support-access");
        assertThat(rows.stream().filter(r -> r.get("http_method").equals("DELETE")).map(r -> r.get("outcome_status")))
                .containsExactly(403);
        assertThat(rows.stream().filter(r -> r.get("http_method").equals("GET")).map(r -> r.get("outcome_status")))
                .containsOnly(200);
        // The refused consent change did not happen.
        assertThat(json(get("/api/v1/me/support-access", member.accessToken())).get("consentGranted").asBoolean())
                .isTrue();
    }

    @Test
    void theSessionExpiresAfterThirtyMinutes() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        JsonNode started = json(start(admin, member.id(), Map.of("reason", REASON)));

        clock.advance(Duration.ofMinutes(30).plusSeconds(1));

        assertProblem(get("/api/v1/profile", started.get("accessToken").asString()), 401, "unauthorized");
        // The token is refused on its own expiry; the record is closed by the minute sweep.
        impersonations.endExpiredSessions();
        assertThat(endCauseOf(started)).isEqualTo("EXPIRED");
        assertThat(auditCount("IMPERSONATION_ENDED", member.id())).isEqualTo(1);
    }

    @Test
    void exitingEndsTheSessionImmediately() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        JsonNode started = json(start(admin, member.id(), Map.of("reason", REASON)));
        String token = started.get("accessToken").asString();

        assertThat(post("/api/v1/me/impersonation/end", token, null).getStatusCode().value()).isEqualTo(204);

        assertProblem(get("/api/v1/profile", token), 401, "unauthorized");
        assertThat(endCauseOf(started)).isEqualTo("EXITED");
        assertThat(auditCount("IMPERSONATION_ENDED", member.id())).isEqualTo(1);
    }

    @Test
    void withdrawingConsentEndsTheSessionImmediately() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        JsonNode started = json(start(admin, member.id(), Map.of("reason", REASON)));

        ResponseEntity<String> withdrawn =
                exchange(HttpMethod.PUT, "/api/v1/me/support-access/consent", member.accessToken(), Map.of("granted", false));
        assertThat(withdrawn.getStatusCode().value()).as(withdrawn.getBody()).isEqualTo(200);
        assertThat(json(withdrawn).get("consentGranted").asBoolean()).isFalse();

        assertProblem(get("/api/v1/profile", started.get("accessToken").asString()), 401, "unauthorized");
        assertThat(endCauseOf(started)).isEqualTo("CONSENT_WITHDRAWN");
    }

    @Test
    void suspendingTheMemberEndsTheSessionImmediately() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        JsonNode started = json(start(admin, member.id(), Map.of("reason", REASON)));

        exchange(HttpMethod.PATCH, "/api/v1/admin/members/" + member.id(), admin.adminToken(), Map.of("status", "SUSPENDED"));

        assertProblem(get("/api/v1/profile", started.get("accessToken").asString()), 401, "unauthorized");
        assertThat(endCauseOf(started)).isEqualTo("REVOKED");
    }

    @Test
    void anImpersonationTokenNeverReachesTheAdminApi() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        String token = json(start(admin, member.id(), Map.of("reason", REASON))).get("accessToken").asString();

        assertProblem(get("/api/v1/admin/members", token), 404, "not-found");
        assertProblem(get("/api/v1/admin/nope", token), 404, "not-found");
        // A write is refused as read-only before routing, exactly as it is on a path that does not exist.
        ResponseEntity<String> unknownWrite = post("/api/v1/nope", token, Map.of("email", "a@example.com"));
        ResponseEntity<String> adminWrite =
                post("/api/v1/admin/invitations", token, Map.of("email", "a@example.com", "plan", "FREE"));
        assertProblem(unknownWrite, 403, "impersonation-read-only");
        assertProblem(adminWrite, 403, "impersonation-read-only");
        assertThat(withoutRequestSpecificMembers(adminWrite)).isEqualTo(withoutRequestSpecificMembers(unknownWrite));
        assertThat(
                        jdbc.queryForObject(
                                "SELECT count(*) FROM wealth.invitations WHERE email_normalized = 'a@example.com'",
                                Integer.class))
                .isZero();
    }

    @Test
    void demotingTheAdminEndsTheSupportSessionTheyStarted() {
        Admin acting = signInAdmin();
        Admin other = signInAdmin();
        Member member = signInMember("FREE", true);
        JsonNode started = json(start(acting, member.id(), Map.of("reason", REASON)));
        String token = started.get("accessToken").asString();
        assertThat(get("/api/v1/profile", token).getStatusCode().value()).isEqualTo(200);

        ResponseEntity<String> demoted =
                exchange(HttpMethod.PATCH, "/api/v1/admin/members/" + acting.id(), other.adminToken(), Map.of("role", "MEMBER"));
        assertThat(demoted.getStatusCode().value()).as(demoted.getBody()).isEqualTo(200);

        assertProblem(get("/api/v1/profile", token), 401, "unauthorized");
        assertThat(endCauseOf(started)).isEqualTo("REVOKED");
        assertThat(auditCount("IMPERSONATION_ENDED", member.id())).isEqualTo(1);
    }

    @Test
    void aReasonIsMeasuredInCharactersNotUtf16Units() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);

        // Three emoji are six UTF-16 units but three characters: too short, and refused as such rather
        // than reaching the database constraint.
        assertProblem(start(admin, member.id(), Map.of("reason", "😀😀😀")), 400, "validation-failed");
    }

    private ResponseEntity<String> start(Admin admin, UUID memberId, Map<String, ?> body) {
        return post("/api/v1/admin/members/" + memberId + "/impersonation", admin.adminToken(), body);
    }

    private String endCauseOf(JsonNode started) {
        return jdbc.queryForObject(
                "SELECT end_cause FROM wealth.impersonation_sessions WHERE id = ?",
                String.class,
                UUID.fromString(started.get("sessionId").asString()));
    }

    private JsonNode claimsOf(String jwt) {
        return objectMapper.readTree(
                new String(Base64.getUrlDecoder().decode(jwt.split("\\.")[1]), StandardCharsets.UTF_8));
    }
}
