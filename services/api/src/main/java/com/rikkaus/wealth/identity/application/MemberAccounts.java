package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.identity.domain.UserAccountRepository;
import com.rikkaus.wealth.identity.session.RefreshTokenService;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import com.rikkaus.wealth.shared.security.PrincipalAccessState.MemberAccess;
import java.time.Clock;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The account rows, for the membership slice and the security filter: read, search, and change role,
 * status and plan.
 *
 * <p>The invariants that live on the row are enforced here, inside the transaction that changes it: the
 * last active Admin cannot be demoted or suspended, and suspension revokes every refresh token. Rules
 * about <em>who</em> is changing the row — an Admin cannot change themselves — belong to the caller, which
 * knows the actor.
 */
@Service
public class MemberAccounts {

    private final UserAccountRepository users;
    private final RefreshTokenService refreshTokens;
    private final Clock clock;

    MemberAccounts(UserAccountRepository users, RefreshTokenService refreshTokens, Clock clock) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Optional<MemberAccount> find(UUID id) {
        return users.findById(id).map(MemberAccount::of);
    }

    @Transactional(readOnly = true)
    public List<MemberAccount> search(String query, AccountStatus status, AccountPlan plan, AccountRole role) {
        return users.search(containsPattern(query), status, plan, role).stream()
                .map(MemberAccount::of)
                .toList();
    }

    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return users.existsByNormalizedEmail(email.trim().toLowerCase(Locale.ROOT));
    }

    /** Display names by id, for rendering audit rows and invitations. Unknown ids are simply absent. */
    @Transactional(readOnly = true)
    public Map<UUID, MemberAccount> findAll(Collection<UUID> ids) {
        if (ids.isEmpty()) {
            return Map.of();
        }
        return users.findByIdIn(ids).stream()
                .map(MemberAccount::of)
                .collect(Collectors.toMap(MemberAccount::id, Function.identity()));
    }

    @Transactional(readOnly = true)
    public boolean isActiveAdmin(UUID id) {
        return users.findById(id).map(UserAccount::isActiveAdmin).orElse(false);
    }

    /** Whether a member token's user may use member endpoints right now. */
    @Transactional(readOnly = true)
    public MemberAccess accessOf(UUID id) {
        return users.findById(id)
                .map(
                        user -> {
                            if (!user.isActive()) {
                                return MemberAccess.REVOKED;
                            }
                            return user.hasAcceptedInvitation()
                                    ? MemberAccess.ALLOWED
                                    : MemberAccess.INVITATION_NOT_ACCEPTED;
                        })
                .orElse(MemberAccess.REVOKED);
    }

    /**
     * Applies the requested changes, each optional, and reports the row before and after.
     *
     * @throws ApiException {@code not-found} for an unknown id; {@code last-admin} when the change would
     *     leave no active Admin
     */
    @Transactional
    public AccountChange change(UUID id, AccountStatus status, AccountPlan plan, AccountRole role) {
        // The lock comes first, before the row is read, so a concurrent demotion is seen as committed.
        List<UUID> activeAdmins = users.lockActiveAdminIds();
        UserAccount user =
                users.findById(id)
                        .orElseThrow(
                                () -> new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail()));
        MemberAccount before = MemberAccount.of(user);
        boolean leavesActiveAdmins =
                (status != null && status != AccountStatus.ACTIVE)
                        || (role != null && role != AccountRole.ADMIN);
        if (leavesActiveAdmins && activeAdmins.contains(id) && activeAdmins.size() <= 1) {
            throw new ApiException(ProblemType.LAST_ADMIN, ProblemType.LAST_ADMIN.safeDetail());
        }
        var now = clock.instant();
        if (status != null) {
            user.changeStatus(status, now);
        }
        if (plan != null) {
            user.changePlan(plan, now);
        }
        if (role != null) {
            user.changeRole(role, now);
        }
        MemberAccount after = MemberAccount.of(users.save(user));
        if (before.status() == AccountStatus.ACTIVE && after.status() == AccountStatus.SUSPENDED) {
            refreshTokens.revokeAllOf(id);
        }
        return new AccountChange(before, after);
    }

    /** A {@code LIKE} pattern for a free-text search, with the wildcards in the text itself escaped. */
    private static String containsPattern(String query) {
        if (query == null || query.isBlank()) {
            return null;
        }
        String escaped =
                query.trim()
                        .toLowerCase(Locale.ROOT)
                        .replace("\\", "\\\\")
                        .replace("%", "\\%")
                        .replace("_", "\\_");
        return "%" + escaped + "%";
    }

    public record AccountChange(MemberAccount before, MemberAccount after) {}
}
