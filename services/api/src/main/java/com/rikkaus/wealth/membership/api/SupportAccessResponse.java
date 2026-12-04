package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.membership.application.SupportAccessService.ActiveSession;
import com.rikkaus.wealth.membership.application.SupportAccessService.SupportAccessView;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** The member's support-access consent and any live support session. */
@Schema(description = "Whether the Rikkaus team may view this member's data read-only, and any live session.")
public record SupportAccessResponse(
        @Schema(example = "true") boolean consentGranted,
        @Schema(description = "Null when the member never answered.", example = "2026-11-15T02:31:00Z")
                @Nullable Instant consentRecordedAt,
        @Schema(description = "The live support session, or null.") @Nullable ActiveSupportSession activeSession) {

    static SupportAccessResponse of(SupportAccessView view) {
        ActiveSession active = view.activeSession();
        return new SupportAccessResponse(
                view.consentGranted(),
                view.consentRecordedAt(),
                active == null
                        ? null
                        : new ActiveSupportSession(
                                active.sessionId(), active.adminDisplayName(), active.startedAt(), active.expiresAt()));
    }

    /** A support session that is live right now. */
    @Schema(name = "ActiveSupportSession", description = "A support session that is live right now.")
    public record ActiveSupportSession(
            @Schema(example = "5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48") UUID sessionId,
            @Schema(example = "Trịnh Thiện") @Nullable String adminDisplayName,
            @Schema(example = "2026-12-03T15:40:00Z") Instant startedAt,
            @Schema(example = "2026-12-03T16:10:00Z") Instant expiresAt) {}
}
