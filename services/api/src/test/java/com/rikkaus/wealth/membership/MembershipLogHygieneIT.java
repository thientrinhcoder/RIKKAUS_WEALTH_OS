package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/**
 * Runs every membership flow once and reads the log it produced: no token, no access reason and no
 * financial value may appear in it.
 */
@ExtendWith(OutputCaptureExtension.class)
class MembershipLogHygieneIT extends MembershipIntegrationTest {

    private static final String REASON = "Lý do hỗ trợ đặc biệt 7Q2Z cho kiểm tra log";
    private static final String RATE = "25137.4321";

    @Test
    void noTokenReasonOrFinancialValueReachesTheLog(CapturedOutput output) {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        exchange(
                HttpMethod.PUT,
                "/api/v1/settings/exchange-rate",
                member.accessToken(),
                Map.of("usdToVndRate", RATE, "effectiveDate", LocalDate.now(ZoneOffset.UTC).toString()));
        JsonNode started =
                json(post("/api/v1/admin/members/" + member.id() + "/impersonation", admin.adminToken(), Map.of("reason", REASON)));
        String impersonationToken = started.get("accessToken").asString();
        get("/api/v1/settings/exchange-rate", impersonationToken);
        exchange(HttpMethod.PUT, "/api/v1/profile", impersonationToken, Map.of("displayName", "Không được ghi"));
        get("/api/v1/admin/audit-events", admin.adminToken());
        exchange(HttpMethod.PUT, "/api/v1/me/support-access/consent", member.accessToken(), Map.of("granted", false));
        get("/api/v1/profile", impersonationToken);
        post("/api/v1/auth/refresh", null, Map.of("refreshToken", member.refreshToken()));
        // A suspended member's refusal is logged as well.
        exchange(HttpMethod.PATCH, "/api/v1/admin/members/" + member.id(), admin.adminToken(), Map.of("status", "SUSPENDED"));
        googleSignIn(identity(member.subject(), member.email(), true));

        String log = output.getAll();
        assertThat(log).isNotBlank();
        for (String secret :
                new String[] {
                    admin.adminToken(),
                    admin.memberToken(),
                    member.accessToken(),
                    member.refreshToken(),
                    impersonationToken,
                    REASON,
                    "7Q2Z",
                    RATE,
                    member.email()
                }) {
            assertThat(log).as("the log must not contain a secret value").doesNotContain(secret);
        }
    }
}
