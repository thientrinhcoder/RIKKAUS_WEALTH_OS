package com.rikkaus.wealth.membership.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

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
                @NotBlank(message = "must not be blank")
                @Size(min = 5, max = 500, message = "must be between 5 and 500 characters")
                String reason) {}
