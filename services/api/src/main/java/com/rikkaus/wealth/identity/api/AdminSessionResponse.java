package com.rikkaus.wealth.identity.api;

import com.rikkaus.wealth.identity.application.AdminSignInService.AdminSession;
import com.rikkaus.wealth.identity.application.MemberAccount;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.annotation.Nullable;
import java.time.Instant;
import java.util.UUID;

/**
 * A separate, short admin session. It has no refresh token: when it ends the Admin passes the Google gate
 * again, which is the point of the gate.
 */
@Schema(description = "A 15-minute admin session. No refresh token; sign in through the admin gate again.")
public record AdminSessionResponse(
        @Schema(description = "Bearer token for `/api/v1/admin/**` only. Refused on every member path.")
                String accessToken,
        @Schema(example = "Bearer") String tokenType,
        @Schema(example = "900") long expiresInSeconds,
        @Schema(example = "2026-12-03T16:24:00Z") Instant expiresAt,
        AdminIdentity admin) {

    static AdminSessionResponse of(AdminSession session) {
        MemberAccount admin = session.admin();
        return new AdminSessionResponse(
                session.accessToken(),
                "Bearer",
                session.expiresIn().toSeconds(),
                session.expiresAt(),
                new AdminIdentity(admin.id(), admin.email(), admin.displayName()));
    }

    /** Who the admin session belongs to. */
    @Schema(name = "AdminIdentity", description = "The Admin the session belongs to.")
    public record AdminIdentity(
            @Schema(example = "6b1d2f4e-8a3c-4f0e-9d27-5c18e0a7b392") UUID id,
            @Schema(example = "admin@example.com") String email,
            @Schema(example = "Trịnh Thiện") @Nullable String displayName) {}
}
