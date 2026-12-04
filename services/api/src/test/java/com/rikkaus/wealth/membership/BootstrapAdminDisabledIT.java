package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.TestPropertySource;

/**
 * An empty bootstrap list promotes nobody: the base configuration fails closed.
 *
 * <p>A separate class because the list is read at startup, so proving the empty case needs its own
 * application context; the property override is what gives it one.
 */
@TestPropertySource(properties = "rikkaus.membership.bootstrap-admin-emails=")
class BootstrapAdminDisabledIT extends MembershipIntegrationTest {

    @Test
    void withAnEmptyListAnAddressThatWouldMatchIsRefusedLikeAnyUninvitedOne() {
        String subject = uniqueSubject();

        ResponseEntity<String> response = googleSignIn(identity(subject, BOOTSTRAP_EMAIL, true));

        assertProblem(response, 403, "invitation-required");
        assertThat(
                        jdbc.queryForObject(
                                "SELECT count(*) FROM wealth.users WHERE google_subject = ?",
                                Integer.class,
                                subject))
                .isZero();
    }

    @Test
    void emptyingTheListNeverDemotesAnExistingAdmin() {
        Member member = signInMember("FREE", true);
        jdbc.update("UPDATE wealth.users SET role = 'ADMIN' WHERE id = ?", member.id());

        ResponseEntity<String> response = googleSignIn(identity(member.subject(), member.email(), true));

        assertThat(response.getStatusCode().value()).isEqualTo(200);
        assertThat(userRow(member.id()).get("role")).isEqualTo("ADMIN");
    }
}
