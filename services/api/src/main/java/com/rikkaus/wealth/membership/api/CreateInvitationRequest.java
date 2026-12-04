package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.shared.account.AccountPlan;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Invites an address. It is matched case-insensitively against a verified Google email at sign-in. */
@Schema(description = "Invites an email address on a plan.")
public record CreateInvitationRequest(
        @Schema(example = "tran.thu.ha@example.com", requiredMode = Schema.RequiredMode.REQUIRED)
                @NotBlank(message = "must not be blank")
                @Email(message = "must be an email address")
                @Size(max = 320, message = "must be at most 320 characters")
                String email,
        @Schema(example = "PAID", requiredMode = Schema.RequiredMode.REQUIRED)
                @NotNull(message = "must not be null")
                AccountPlan plan) {}
