package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.membership.application.ImpersonationService.StartedImpersonation;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** A started support session and the read-only token for it. */
@Schema(description = "A read-only support session of at most 30 minutes.")
public record ImpersonationSessionResponse(
        @Schema(example = "5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48") UUID sessionId,
        @Schema(description = "Member-audience bearer token whose subject is the member and actor the Admin.")
                String accessToken,
        @Schema(example = "Bearer") String tokenType,
        @Schema(example = "1800") long expiresInSeconds,
        @Schema(example = "2026-12-03T16:10:00Z") Instant expiresAt,
        @Schema(description = "Always true: every write is refused.", example = "true") boolean readOnly,
        ImpersonatedMember member) {

    static ImpersonationSessionResponse of(StartedImpersonation started) {
        MemberAccount member = started.member();
        return new ImpersonationSessionResponse(
                started.sessionId(),
                started.accessToken(),
                "Bearer",
                started.expiresIn().toSeconds(),
                started.expiresAt(),
                true,
                new ImpersonatedMember(member.id(), member.email(), member.displayName()));
    }

    /** The member being viewed. */
    @Schema(name = "ImpersonatedMember", description = "The member being viewed.")
    public record ImpersonatedMember(
            @Schema(example = "0f2c8d14-5b7a-4e91-a3c6-8d2e7f1b9a40") UUID id,
            @Schema(example = "minh.anh@example.com") String email,
            @Schema(example = "Nguyễn Minh Anh") @Nullable String displayName) {}
}
