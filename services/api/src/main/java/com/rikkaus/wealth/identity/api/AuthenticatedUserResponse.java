package com.rikkaus.wealth.identity.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.annotation.Nullable;
import java.util.UUID;

/**
 * The user, as the API describes them.
 *
 * <p>A separate record rather than serializing {@link UserAccount} directly, so the Google subject and
 * the timestamps stay out of every response by construction. Adding a column to the entity cannot widen
 * the API.
 *
 * <p>{@code adminPortal} appears only for an Admin and is omitted otherwise — not sent as {@code false} — so
 * a member's payload is exactly what it was before the admin portal existed and says nothing about it.
 */
@Schema(description = "The signed-in user.")
public record AuthenticatedUserResponse(
        @Schema(example = "0f2c8d14-6b3a-4c7e-9f51-8ad2e6b40c93") UUID id,
        @Schema(example = "an.nguyen@example.com") String email,
        @Schema(example = "An Nguyễn") @Nullable String displayName,
        @Schema(
                        description =
                                "False until the member accepts the invitation screen; until then every other "
                                        + "member endpoint answers 403 `invitation-not-accepted`.",
                        example = "true")
                boolean invitationAccepted,
        @Schema(description = "The member's plan.", example = "FREE") AccountPlan plan,
        @Schema(
                        description = "Present, and true, only for an Admin. Omitted for everyone else.",
                        requiredMode = Schema.RequiredMode.NOT_REQUIRED,
                        example = "true")
                @JsonInclude(JsonInclude.Include.NON_NULL)
                @Nullable Boolean adminPortal) {

    static AuthenticatedUserResponse of(UserAccount user) {
        // The effective name, not the raw column: the session probe and the profile resource must not
        // disagree about what the user is called.
        return new AuthenticatedUserResponse(
                user.getId(),
                user.getEmail(),
                user.effectiveDisplayName(),
                user.hasAcceptedInvitation(),
                user.getPlan(),
                user.getRole() == AccountRole.ADMIN ? Boolean.TRUE : null);
    }
}
