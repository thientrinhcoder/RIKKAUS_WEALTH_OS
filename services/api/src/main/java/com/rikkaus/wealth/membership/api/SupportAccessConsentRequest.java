package com.rikkaus.wealth.membership.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/** Grants or withdraws support-access consent. Withdrawing ends any live support session at once. */
@Schema(description = "Grants or withdraws support-access consent.")
public record SupportAccessConsentRequest(
        @Schema(example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
                @NotNull(message = "must not be null")
                Boolean granted) {}
