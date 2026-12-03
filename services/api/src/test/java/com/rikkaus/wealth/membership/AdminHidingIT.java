package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.identity.google.GoogleIdentity;
import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.JsonNode;

/**
 * The admin API is invisible to everyone but a live admin session, and the admin session is separate from
 * the member one.
 */
class AdminHidingIT extends MembershipIntegrationTest {

    @Test
    void withoutATokenTheAdminPrefixAnswersExactlyLikeAnyOtherProtectedPath() {
        ResponseEntity<String> unknown = get("/api/v1/nope", null);
        ResponseEntity<String> members = get("/api/v1/admin/members", null);
        ResponseEntity<String> missing = get("/api/v1/admin/nope", null);

        assertProblem(members, 401, "unauthorized");
        assertProblem(missing, 401, "unauthorized");
        assertThat(withoutRequestSpecificMembers(members)).isEqualTo(withoutRequestSpecificMembers(unknown));
        assertThat(withoutRequestSpecificMembers(missing)).isEqualTo(withoutRequestSpecificMembers(unknown));
    }

    @Test
    void aMemberTokenGetsTheSameNotFoundAsAnAuthenticatedUnknownPath() {
        Member member = signInMember("FREE", true);
        Admin admin = signInAdmin();
        ResponseEntity<String> unknown = get("/api/v1/does-not-exist", member.accessToken());
        assertProblem(unknown, 404, "not-found");
        JsonNode expected = withoutRequestSpecificMembers(unknown);

        for (String token : new String[] {member.accessToken(), admin.memberToken()}) {
            for (ResponseEntity<String> response :
                    new ResponseEntity[] {
                        get("/api/v1/admin/members", token),
                        get("/api/v1/admin/nope", token),
                        get("/api/v1/admin/members/" + member.id(), token),
                        post("/api/v1/admin/invitations", token, Map.of("email", "x@example.com", "plan", "FREE")),
                        exchange(HttpMethod.DELETE, "/api/v1/admin/invitations/" + UUID.randomUUID(), token, null)
                    }) {
                assertProblem(response, 404, "not-found");
                assertThat(withoutRequestSpecificMembers(response)).isEqualTo(expected);
                // The same member set, so not even the presence of `instance` tells the two apart.
                assertThat(json(response).propertyNames()).isEqualTo(json(unknown).propertyNames());
            }
        }
    }

    @Test
    void aMemberNotYetPastTheWelcomeScreenGetsWhatAnUnknownPathGivesThem() {
        String email = uniqueEmail("gia.bao");
        invite(email, "FREE");
        String token = json(googleSignIn(identity(uniqueSubject(), email, true))).get("accessToken").asString();

        ResponseEntity<String> unknown = get("/api/v1/does-not-exist", token);
        ResponseEntity<String> admin = get("/api/v1/admin/members", token);

        assertProblem(unknown, 403, "invitation-not-accepted");
        assertProblem(admin, 403, "invitation-not-accepted");
        assertThat(withoutRequestSpecificMembers(admin)).isEqualTo(withoutRequestSpecificMembers(unknown));
    }

    @Test
    void aPercentEncodedAdminPathIsHiddenLikeAnyOther() {
        Member member = signInMember("FREE", true);

        ResponseEntity<String> encodedAdmin = getRaw("/api/v1/%61dmin/members", member.accessToken());
        ResponseEntity<String> encodedUnknown = getRaw("/api/v1/%61bc/members", member.accessToken());

        assertProblem(encodedUnknown, 404, "not-found");
        assertProblem(encodedAdmin, 404, "not-found");
        assertThat(json(encodedAdmin).propertyNames()).isEqualTo(json(encodedUnknown).propertyNames());
    }

    @Test
    void anAdminSessionCarriesTheAdminAudienceAndAnAuthTime() {
        Admin admin = signInAdmin();

        JsonNode claims = claimsOf(admin.adminToken());

        assertThat(claims.get("aud").toString()).contains("admin");
        assertThat(claims.get("sub").asString()).isEqualTo(admin.id().toString());
        assertThat(claims.has("auth_time")).isTrue();
        assertThat(claims.get("exp").asLong() - claims.get("iat").asLong()).isEqualTo(900);
        assertThat(claimsOf(admin.memberToken()).get("aud").toString()).contains("member");
        assertThat(auditCount("ADMIN_SIGN_IN", admin.id())).isEqualTo(1);
        assertThat(get("/api/v1/admin/members", admin.adminToken()).getStatusCode().value()).isEqualTo(200);
    }

    @Test
    void theAdminGateRefusesANonAdminWithNotFoundAndRecordsTheAttempt() {
        Member member = signInMember("FREE", true);

        ResponseEntity<String> refused = adminGoogleSignIn(identity(member.subject(), member.email(), true));

        assertProblem(refused, 404, "not-found");
        assertThat(auditCount("ADMIN_SIGN_IN_REFUSED", member.id())).isEqualTo(1);
        // Someone with no account at all gets the same answer.
        assertProblem(adminGoogleSignIn(identity(uniqueSubject(), uniqueEmail("la"), true)), 404, "not-found");
    }

    @Test
    void theAdminGateRefusesAGoogleSignInThatIsNotFresh() {
        Admin admin = signInAdmin();
        GoogleIdentity stale =
                new GoogleIdentity(
                        admin.subject(), BOOTSTRAP_EMAIL, true, "Trịnh Thiện", now().minus(Duration.ofMinutes(6)));
        GoogleIdentity noAuthTime = new GoogleIdentity(admin.subject(), BOOTSTRAP_EMAIL, true, "Trịnh Thiện");

        assertProblem(adminGoogleSignIn(stale), 401, "admin-reauthentication-required");
        assertProblem(adminGoogleSignIn(noAuthTime), 401, "admin-reauthentication-required");
    }

    @Test
    void anAdminSessionEndsAfterFifteenMinutesAndHasNoRenewal() {
        Admin admin = signInAdmin();

        clock.advance(Duration.ofMinutes(15).plusSeconds(1));

        assertProblem(get("/api/v1/admin/members", admin.adminToken()), 401, "unauthorized");
    }

    @Test
    void aDemotedAdminLosesTheAdminApiOnTheVeryNextRequest() {
        Admin first = signInAdmin();
        Admin second = signInAdmin();
        assertThat(get("/api/v1/admin/members", second.adminToken()).getStatusCode().value()).isEqualTo(200);

        ResponseEntity<String> demoted =
                exchange(
                        HttpMethod.PATCH,
                        "/api/v1/admin/members/" + second.id(),
                        first.adminToken(),
                        Map.of("role", "MEMBER"));
        assertThat(demoted.getStatusCode().value()).as(demoted.getBody()).isEqualTo(200);

        assertProblem(get("/api/v1/admin/members", second.adminToken()), 404, "not-found");
        assertThat(auditCount("MEMBER_ROLE_CHANGED", second.id())).isEqualTo(1);
    }

    @Test
    void anAdminTokenIsNotAMemberSession() {
        Admin admin = signInAdmin();

        assertProblem(get("/api/v1/profile", admin.adminToken()), 401, "unauthorized");
        assertProblem(get("/api/v1/auth/session", admin.adminToken()), 401, "unauthorized");
        assertProblem(get("/api/v1/assets", admin.adminToken()), 401, "unauthorized");
    }

    @Test
    void adminLogoutAcceptsTheAdminBearer() {
        Admin admin = signInAdmin();

        assertThat(post("/api/v1/auth/admin/logout", admin.adminToken(), null).getStatusCode().value())
                .isEqualTo(204);
    }

    private JsonNode claimsOf(String jwt) {
        String payload = jwt.split("\\.")[1];
        return objectMapper.readTree(
                new String(Base64.getUrlDecoder().decode(payload), StandardCharsets.UTF_8));
    }
}
