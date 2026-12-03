package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** A member sees every support access to their own data, and nobody else's. */
class SupportAccessHistoryIT extends MembershipIntegrationTest {

    private static final String REASON = "Kiểm tra số dư USD hiển thị sai";

    @Test
    void aMemberReadsTheirOwnHistoryWithReasonAndRequestCount() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        Member other = signInMember("FREE", true);

        JsonNode started =
                json(post("/api/v1/admin/members/" + member.id() + "/impersonation", admin.adminToken(), Map.of("reason", REASON)));
        String token = started.get("accessToken").asString();
        get("/api/v1/profile", token);
        get("/api/v1/assets", token);

        JsonNode live = json(get("/api/v1/me/support-access", member.accessToken()));
        assertThat(live.get("consentGranted").asBoolean()).isTrue();
        assertThat(live.has("consentRecordedAt")).isTrue();
        assertThat(live.get("activeSession").get("sessionId").asString()).isEqualTo(started.get("sessionId").asString());
        assertThat(live.get("activeSession").get("adminDisplayName").asString()).isEqualTo("Nguyễn Minh Anh");

        post("/api/v1/me/impersonation/end", token, null);

        JsonNode history = json(get("/api/v1/me/support-access/history", member.accessToken()));
        assertThat(history.isArray()).isTrue();
        assertThat(history.size()).isEqualTo(1);
        JsonNode entry = history.get(0);
        assertThat(entry.get("sessionId").asString()).isEqualTo(started.get("sessionId").asString());
        assertThat(entry.get("reason").asString()).isEqualTo(REASON);
        assertThat(entry.get("adminDisplayName").asString()).isEqualTo("Nguyễn Minh Anh");
        assertThat(entry.get("endCause").asString()).isEqualTo("EXITED");
        // Two reads and the exit itself: every request made with the support token is counted.
        assertThat(entry.get("requestCount").asInt()).isEqualTo(3);
        assertThat(entry.has("startedAt")).isTrue();
        assertThat(entry.has("endedAt")).isTrue();
        assertThat(json(get("/api/v1/me/support-access", member.accessToken())).get("activeSession").isNull())
                .isTrue();

        JsonNode othersHistory = json(get("/api/v1/me/support-access/history", other.accessToken()));
        assertThat(othersHistory.isArray()).isTrue();
        assertThat(othersHistory.size()).isZero();
    }
}
