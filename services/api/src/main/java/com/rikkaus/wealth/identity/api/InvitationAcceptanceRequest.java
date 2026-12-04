package com.rikkaus.wealth.identity.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * The welcome screen's answer. The consent checkbox is never pre-ticked and is a separate question from
 * accepting, so {@code false} is a valid answer and only a missing value is rejected.
 */
@Schema(description = "Accepts the invitation and answers the support-access consent question.")
public record InvitationAcceptanceRequest(
        @Schema(
                        description =
                                "Whether the Rikkaus team may view this member's financial data read-only when "
                                        + "helping them. Every access is recorded and the member can withdraw it in "
                                        + "settings.",
                        example = "true",
                        requiredMode = Schema.RequiredMode.REQUIRED)
                @NotNull(message = "must not be null")
                Boolean supportAccessConsent) {}
