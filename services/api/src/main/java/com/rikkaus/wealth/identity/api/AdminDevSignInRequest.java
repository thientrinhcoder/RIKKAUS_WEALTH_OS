package com.rikkaus.wealth.identity.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/** Which local development Admin to open an admin session for. */
public record AdminDevSignInRequest(
        @NotBlank(message = "must not be blank") @Email(message = "must be an email address") String email) {}
