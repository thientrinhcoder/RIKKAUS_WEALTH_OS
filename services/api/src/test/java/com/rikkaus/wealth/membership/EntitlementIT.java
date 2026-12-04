package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.testfixtures.PaidFeatureFixtureController;
import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.JsonNode;

/**
 * {@code beta_all_access} decides at request time what a FREE member may use, with no restart and no code
 * change.
 */
@Import(PaidFeatureFixtureController.class)
class EntitlementIT extends MembershipIntegrationTest {

    private static final String PAID_FEATURE = "/test-fixtures/paid-feature";

    @AfterEach
    void betaAccessIsBackOn() {
        jdbc.update("UPDATE wealth.app_settings SET value = 'true' WHERE key = 'beta_all_access'");
    }

    @Test
    void theBetaSwitchOpensAndClosesPaidFeaturesForFreeMembers() {
        Admin admin = signInAdmin();
        Member free = signInMember("FREE", true);
        Member paid = signInMember("PAID", true);

        assertThat(get(PAID_FEATURE, free.accessToken()).getStatusCode().value()).isEqualTo(200);
        JsonNode settings = json(get("/api/v1/admin/settings", admin.adminToken()));
        assertThat(settings.get("betaAllAccess").asBoolean()).isTrue();

        ResponseEntity<String> off =
                exchange(HttpMethod.PUT, "/api/v1/admin/settings/beta-all-access", admin.adminToken(), Map.of("enabled", false));
        assertThat(off.getStatusCode().value()).as(off.getBody()).isEqualTo(200);
        assertThat(json(off).get("betaAllAccess").asBoolean()).isFalse();
        assertThat(json(off).has("updatedAt")).isTrue();

        ResponseEntity<String> refused = get(PAID_FEATURE, free.accessToken());
        assertProblem(refused, 403, "forbidden");
        assertThat(json(refused).get("detail").asString()).contains("FREE");
        assertThat(get(PAID_FEATURE, paid.accessToken()).getStatusCode().value()).isEqualTo(200);

        exchange(HttpMethod.PUT, "/api/v1/admin/settings/beta-all-access", admin.adminToken(), Map.of("enabled", true));
        assertThat(get(PAID_FEATURE, free.accessToken()).getStatusCode().value()).isEqualTo(200);

        Integer changes =
                jdbc.queryForObject(
                        "SELECT count(*) FROM wealth.audit_events WHERE type = 'SETTING_CHANGED' AND actor_user_id = ?",
                        Integer.class,
                        admin.id());
        assertThat(changes).isEqualTo(2);
    }
}
