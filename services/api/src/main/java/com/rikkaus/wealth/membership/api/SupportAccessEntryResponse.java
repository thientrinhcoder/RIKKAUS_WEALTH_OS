package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.membership.application.SupportAccessService.HistoryEntry;
import com.rikkaus.wealth.membership.domain.ImpersonationEndCause;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** One past or live support session, as the member sees it. */
@Schema(name = "SupportAccessEntry", description = "One support session on this member, past or live.")
public record SupportAccessEntryResponse(
        @Schema(example = "5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48") UUID sessionId,
        @Schema(example = "Trịnh Thiện") @Nullable String adminDisplayName,
        @Schema(example = "Kiểm tra số dư USD hiển thị sai") String reason,
        @Schema(example = "2026-12-03T15:40:00Z") Instant startedAt,
        @Schema(description = "Null while the session is live.", example = "2026-12-03T15:52:00Z") @Nullable Instant endedAt,
        @Schema(description = "Null while the session is live.", example = "EXITED") @Nullable ImpersonationEndCause endCause,
        @Schema(description = "Requests the Admin made during the session.", example = "14") int requestCount) {

    static SupportAccessEntryResponse of(HistoryEntry entry) {
        return new SupportAccessEntryResponse(
                entry.sessionId(),
                entry.adminDisplayName(),
                entry.reason(),
                entry.startedAt(),
                entry.endedAt(),
                entry.endCause(),
                entry.requestCount());
    }
}
