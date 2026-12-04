package com.rikkaus.wealth.membership.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/** Turns the beta all-access switch on or off. */
@Schema(description = "Turns the beta all-access switch on or off.")
public record BetaAllAccessRequest(
        @Schema(example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
                @NotNull(message = "must not be null")
                Boolean enabled) {}
