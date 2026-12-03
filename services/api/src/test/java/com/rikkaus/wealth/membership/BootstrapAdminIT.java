package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.JsonNode;

/**
 * The first Admin of an environment comes from {@code RIKKAUS_BOOTSTRAP_ADMIN_EMAILS}, and only that way.
 *
 * <p>The test profile lists {@code Bootstrap.Admin@Example.com} in mixed case, so every sign-in below with
 * the lower-case address also proves the match is case-insensitive.
 */
class BootstrapAdminIT extends MembershipIntegrationTest {

    @Test
    void aVerifiedBootstrapEmailBecomesAnActiveAdminWithoutAnInvitation() {
        ResponseEntity<String> response = googleSignIn(identity(uniqueSubject(), BOOTSTRAP_EMAIL, true));

        assertThat(response.getStatusCode().value()).as(response.getBody()).isEqualTo(200);
        JsonNode user = json(response).get("user");
        UUID id = UUID.fromString(user.get("id").asString());
        Map<String, Object> row = userRow(id);
        assertThat(row.get("role")).isEqualTo("ADMIN");
        assertThat(row.get("status")).isEqualTo("ACTIVE");
        assertThat(auditCount("BOOTSTRAP_PROMOTION", id)).isEqualTo(1);
        // The bootstrap admin still meets the invitation-acceptance screen once, and sees the portal flag.
        assertThat(user.get("invitationAccepted").asBoolean()).isFalse();
        assertThat(user.get("adminPortal").asBoolean()).isTrue();
        Map<String, Object> audit =
                jdbc.queryForMap(
                        "SELECT actor_user_id, detail::text AS detail FROM wealth.audit_events "
                                + "WHERE type = 'BOOTSTRAP_PROMOTION' AND subject_user_id = ?",
                        id);
        assertThat(audit.get("actor_user_id")).isNull();
        assertThat((String) audit.get("detail")).contains("bootstrap");
    }

    @Test
    void anUnverifiedBootstrapEmailIsNotPromotedAndNeedsAnInvitation() {
        String subject = uniqueSubject();

        ResponseEntity<String> response = googleSignIn(identity(subject, BOOTSTRAP_EMAIL, false));

        assertProblem(response, 403, "invitation-required");
        assertThat(
                        jdbc.queryForObject(
                                "SELECT count(*) FROM wealth.users WHERE google_subject = ?",
                                Integer.class,
                                subject))
                .isZero();
    }

    @Test
    void anExistingMemberWhoseEmailIsAddedIsPromotedAndNeverDemotedWhenItIsRemoved() {
        Member member = signInMember("FREE", true);
        assertThat(userRow(member.id()).get("role")).isEqualTo("MEMBER");

        // The member's Google email changes to one on the bootstrap list: promoted on that sign-in.
        ResponseEntity<String> promoted =
                googleSignIn(identity(member.subject(), SECOND_BOOTSTRAP_EMAIL, true));
        assertThat(promoted.getStatusCode().value()).as(promoted.getBody()).isEqualTo(200);
        assertThat(userRow(member.id()).get("role")).isEqualTo("ADMIN");
        assertThat(auditCount("BOOTSTRAP_PROMOTION", member.id())).isEqualTo(1);

        // The address no longer matches the list (equivalent to removing it): the role stays.
        ResponseEntity<String> again = googleSignIn(identity(member.subject(), member.email(), true));
        assertThat(again.getStatusCode().value()).isEqualTo(200);
        assertThat(userRow(member.id()).get("role")).isEqualTo("ADMIN");
        assertThat(auditCount("BOOTSTRAP_PROMOTION", member.id())).isEqualTo(1);
    }

    @Test
    void aPromotedAdminWhoChangesTheirGoogleEmailStaysAdmin() {
        String subject = uniqueSubject();
        ResponseEntity<String> first = googleSignIn(identity(subject, BOOTSTRAP_EMAIL, true));
        UUID id = UUID.fromString(json(first).get("user").get("id").asString());

        ResponseEntity<String> later =
                googleSignIn(identity(subject, uniqueEmail("doi.email"), true));

        assertThat(later.getStatusCode().value()).isEqualTo(200);
        assertThat(userRow(id).get("role")).isEqualTo("ADMIN");
        assertThat(json(later).get("user").get("adminPortal").asBoolean()).isTrue();
    }

    @Test
    void aMembersSessionPayloadCarriesNoAdminPortalMember() {
        Member member = signInMember("FREE", true);

        JsonNode session = json(get("/api/v1/auth/session", member.accessToken()));

        assertThat(session.has("adminPortal")).isFalse();
        assertThat(session.get("invitationAccepted").asBoolean()).isTrue();
    }
}
