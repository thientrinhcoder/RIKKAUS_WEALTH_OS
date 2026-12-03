package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.membership.application.InvitationService.InvitationView;
import com.rikkaus.wealth.membership.domain.InvitationStatus;
import com.rikkaus.wealth.shared.account.AccountPlan;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** An invitation as the admin portal shows it. */
@Schema(name = "Invitation", description = "Who may sign in for the first time, and on which plan.")
public record InvitationResponse(
        @Schema(example = "3a9e5c71-2d48-4b06-9f13-7e8c4d2a6b05") UUID id,
        @Schema(example = "tran.thu.ha@example.com") String email,
        @Schema(example = "PAID") AccountPlan plan,
        @Schema(example = "PENDING") InvitationStatus status,
        @Schema(example = "2026-12-01T03:05:00Z") Instant invitedAt,
        @Schema(description = "Display name of the inviting Admin", example = "Trịnh Thiện") @Nullable String invitedBy,
        @Schema(example = "2026-12-02T08:41:00Z") @Nullable Instant acceptedAt) {

    static InvitationResponse of(InvitationView view) {
        return new InvitationResponse(
                view.id(), view.email(), view.plan(), view.status(), view.invitedAt(), view.invitedBy(), view.acceptedAt());
    }
}
