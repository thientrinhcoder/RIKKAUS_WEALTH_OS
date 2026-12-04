package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import java.time.Instant;
import java.util.UUID;

/**
 * An account as other slices see it. Carries no Google subject: that is this slice's identity key and
 * nobody else's business.
 */
public record MemberAccount(
        UUID id,
        String email,
        String displayName,
        AccountRole role,
        AccountStatus status,
        AccountPlan plan,
        Instant joinedAt,
        Instant lastSignedInAt,
        boolean invitationAccepted) {

    static MemberAccount of(UserAccount user) {
        return new MemberAccount(
                user.getId(),
                user.getEmail(),
                user.effectiveDisplayName(),
                user.getRole(),
                user.getStatus(),
                user.getPlan(),
                user.getCreatedAt(),
                user.getLastSignedInAt(),
                user.hasAcceptedInvitation());
    }

    public boolean isActiveAdmin() {
        return role == AccountRole.ADMIN && status == AccountStatus.ACTIVE;
    }
}
