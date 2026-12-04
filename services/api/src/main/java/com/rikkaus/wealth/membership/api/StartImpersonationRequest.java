package com.rikkaus.wealth.membership.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * Why the Admin needs to see the member's data. Shown to the member in their history; never logged and
 * never copied into an audit row.
 */
@Schema(description = "Starts a read-only support session.")
public record StartImpersonationRequest(
        @Schema(
                        description = "Why the member's data is needed. Shown to the member.",
                        example = "Kiểm tra số dư USD hiển thị sai",
                        minLength = 5,
                        maxLength = 500,
                        requiredMode = Schema.RequiredMode.REQUIRED)
                // The 5–500 character bound is checked by the service, in characters rather than UTF-16
                // units, so it agrees with the database constraint.
                @NotBlank(message = "must not be blank")
                String reason) {}
