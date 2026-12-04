package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.membership.application.AdminMemberService.AdminMemberView;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** A member as the admin portal lists it. */
@Schema(name = "AdminMember", description = "A member as the admin portal lists it.")
public record AdminMemberResponse(
        @Schema(example = "0f2c8d14-5b7a-4e91-a3c6-8d2e7f1b9a40") UUID id,
        @Schema(example = "minh.anh@example.com") String email,
        @Schema(example = "Nguyễn Minh Anh") @Nullable String displayName,
        @Schema(example = "MEMBER") AccountRole role,
        @Schema(example = "ACTIVE") AccountStatus status,
        @Schema(example = "FREE") AccountPlan plan,
        @Schema(example = "2026-11-15T02:30:00Z") Instant joinedAt,
        @Schema(example = "2026-12-02T14:14:00Z") @Nullable Instant lastSignedInAt,
        @Schema(description = "Whether the member currently allows read-only support access.", example = "true")
                boolean supportAccessConsent) {

    static AdminMemberResponse of(AdminMemberView view) {
        MemberAccount member = view.account();
        return new AdminMemberResponse(
                member.id(),
                member.email(),
                member.displayName(),
                member.role(),
                member.status(),
                member.plan(),
                member.joinedAt(),
                member.lastSignedInAt(),
                view.supportAccessConsent());
    }
}
