package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import tools.jackson.databind.JsonNode;

/** Invitation-only sign-in, suspension, and the invitation-acceptance step. */
class InvitationSignInIT extends MembershipIntegrationTest {

    @Test
    void anUnknownEmailWithNoInvitationIsRefusedAndNoAccountIsCreated() {
        String subject = uniqueSubject();

        ResponseEntity<String> response =
                googleSignIn(identity(subject, uniqueEmail("chua.moi"), true));

        assertProblem(response, 403, "invitation-required");
        assertThat(
                        jdbc.queryForObject(
                                "SELECT count(*) FROM wealth.users WHERE google_subject = ?",
                                Integer.class,
                                subject))
                .isZero();
    }

    @Test
    void aPendingInvitationIsMatchedCaseInsensitivelyAndCarriesItsPlan() {
        String email = uniqueEmail("tran.thu.ha");
        invite(email, "PAID");

        ResponseEntity<String> response =
                googleSignIn(identity(uniqueSubject(), email.toUpperCase(), true));

        assertThat(response.getStatusCode().value()).as(response.getBody()).isEqualTo(200);
        JsonNode user = json(response).get("user");
        assertThat(user.get("invitationAccepted").asBoolean()).isFalse();
        assertThat(user.has("adminPortal")).isFalse();
        assertThat(user.get("plan").asString()).isEqualTo("PAID");
        UUID id = UUID.fromString(user.get("id").asString());
        Map<String, Object> row = userRow(id);
        assertThat(row.get("role")).isEqualTo("MEMBER");
        assertThat(row.get("plan")).isEqualTo("PAID");
        assertThat(row.get("last_signed_in_at")).isNotNull();
        Map<String, Object> invitation =
                jdbc.queryForMap(
                        "SELECT status, accepted_user_id, accepted_at FROM wealth.invitations "
                                + "WHERE email_normalized = ?",
                        email);
        assertThat(invitation.get("status")).isEqualTo("ACCEPTED");
        assertThat(invitation.get("accepted_user_id")).isEqualTo(id);
        assertThat(invitation.get("accepted_at")).isNotNull();
    }

    @Test
    void aSuspendedAccountIsRefusedAtSignInAndItsRefreshTokensAreRevoked() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);

        ResponseEntity<String> suspended =
                exchange(
                        HttpMethod.PATCH,
                        "/api/v1/admin/members/" + member.id(),
                        admin.adminToken(),
                        Map.of("status", "SUSPENDED"));
        assertThat(suspended.getStatusCode().value()).as(suspended.getBody()).isEqualTo(200);

        assertProblem(googleSignIn(identity(member.subject(), member.email(), true)), 403, "account-suspended");
        assertProblem(
                post("/api/v1/auth/refresh", null, Map.of("refreshToken", member.refreshToken())),
                401,
                "unauthorized");
        assertThat(
                        jdbc.queryForObject(
                                "SELECT count(*) FROM wealth.refresh_tokens WHERE user_id = ? AND revoked_at IS NULL",
                                Integer.class,
                                member.id()))
                .isZero();
        // The still-unexpired access token stops working too.
        assertProblem(get("/api/v1/profile", member.accessToken()), 401, "unauthorized");
    }

    @Test
    void anAccountThatAcceptedBeforeInvitationsExistedStillSignsIn() {
        UUID id = UUID.randomUUID();
        String subject = uniqueSubject();
        jdbc.update(
                "INSERT INTO wealth.users (id, google_subject, email, display_name, created_at, updated_at, "
                        + "invitation_accepted_at) VALUES (?, ?, ?, 'Lê Hoàng Phúc', now(), now(), now())",
                id,
                subject,
                uniqueEmail("hoang.phuc"));

        ResponseEntity<String> response =
                googleSignIn(identity(subject, uniqueEmail("hoang.phuc"), true));

        assertThat(response.getStatusCode().value()).as(response.getBody()).isEqualTo(200);
        assertThat(json(response).get("user").get("invitationAccepted").asBoolean()).isTrue();
    }

    @Test
    void theMigrationBackfillsExistingUsersAsMembersWhoAlreadyAcceptedTheirInvitation() {
        jdbc.execute("DROP DATABASE IF EXISTS backfill_check");
        jdbc.execute("CREATE DATABASE backfill_check");
        DriverManagerDataSource dataSource =
                new DriverManagerDataSource(
                        POSTGRES.getJdbcUrl().replaceFirst("/[^/?]+(\\?|$)", "/backfill_check$1"),
                        POSTGRES.getUsername(),
                        POSTGRES.getPassword());
        Flyway.configure().dataSource(dataSource).target("16").load().migrate();
        JdbcTemplate before = new JdbcTemplate(dataSource);
        Instant created = Instant.parse("2026-11-15T02:30:00Z");
        UUID id = UUID.randomUUID();
        before.update(
                "INSERT INTO wealth.users (id, google_subject, email, display_name, created_at, updated_at) "
                        + "VALUES (?, 'google-subject-pre-feature', 'minh.anh@example.com', 'Nguyễn Minh Anh', ?, ?)",
                id,
                Timestamp.from(created),
                Timestamp.from(created));

        Flyway.configure().dataSource(dataSource).load().migrate();

        Map<String, Object> row = before.queryForMap("SELECT * FROM wealth.users WHERE id = ?", id);
        assertThat(row.get("role")).isEqualTo("MEMBER");
        assertThat(row.get("status")).isEqualTo("ACTIVE");
        assertThat(row.get("plan")).isEqualTo("FREE");
        assertThat(((Timestamp) row.get("invitation_accepted_at")).toInstant()).isEqualTo(created);
        assertThat(
                        before.queryForObject(
                                "SELECT value FROM wealth.app_settings WHERE key = 'beta_all_access'",
                                String.class))
                .isEqualTo("true");
    }

    @Test
    void memberEndpointsAnswerInvitationNotAcceptedUntilTheMemberAccepts() {
        String email = uniqueEmail("gia.bao");
        invite(email, "FREE");
        String token = json(googleSignIn(identity(uniqueSubject(), email, true))).get("accessToken").asString();

        assertProblem(get("/api/v1/profile", token), 403, "invitation-not-accepted");
        assertProblem(get("/api/v1/me/support-access", token), 403, "invitation-not-accepted");
        // The session probe stays reachable: it is how the client learns it must show the welcome screen.
        assertThat(get("/api/v1/auth/session", token).getStatusCode().value()).isEqualTo(200);

        ResponseEntity<String> accepted =
                post("/api/v1/me/invitation-acceptance", token, Map.of("supportAccessConsent", false));
        assertThat(accepted.getStatusCode().value()).as(accepted.getBody()).isEqualTo(200);
        assertThat(json(accepted).get("invitationAccepted").asBoolean()).isTrue();
        assertThat(get("/api/v1/profile", token).getStatusCode().value()).isEqualTo(200);
    }

    @Test
    void acceptingRecordsTheConsentAnswerAndASecondAcceptanceIsAConflict() {
        String email = uniqueEmail("minh.anh");
        invite(email, "FREE");
        JsonNode session = json(googleSignIn(identity(uniqueSubject(), email, true)));
        String token = session.get("accessToken").asString();
        UUID id = UUID.fromString(session.get("user").get("id").asString());

        assertProblem(post("/api/v1/me/invitation-acceptance", token, Map.of()), 400, "validation-failed");
        assertThat(
                        post("/api/v1/me/invitation-acceptance", token, Map.of("supportAccessConsent", true))
                                .getStatusCode()
                                .value())
                .isEqualTo(200);
        assertProblem(
                post("/api/v1/me/invitation-acceptance", token, Map.of("supportAccessConsent", false)),
                409,
                "invitation-already-accepted");

        Map<String, Object> consent =
                jdbc.queryForMap(
                        "SELECT granted, source FROM wealth.support_access_consents WHERE user_id = ?", id);
        assertThat(consent.get("granted")).isEqualTo(true);
        assertThat(consent.get("source")).isEqualTo("INVITATION");
        assertThat(auditCount("SUPPORT_CONSENT_CHANGED", id)).isEqualTo(1);
    }

    @Test
    void decliningConsentStillAcceptsTheInvitationAndRecordsTheRefusal() {
        Member member = signInMember("FREE", false);

        assertThat(
                        jdbc.queryForObject(
                                "SELECT granted FROM wealth.support_access_consents WHERE user_id = ?",
                                Boolean.class,
                                member.id()))
                .isFalse();
        assertThat(json(get("/api/v1/me/support-access", member.accessToken())).get("consentGranted").asBoolean())
                .isFalse();
    }
}
