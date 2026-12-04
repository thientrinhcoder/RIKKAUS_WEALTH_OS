package com.rikkaus.wealth.membership.application;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.identity.application.MemberAccounts.AccountChange;
import com.rikkaus.wealth.membership.domain.ImpersonationEndCause;
import com.rikkaus.wealth.membership.domain.SupportAccessConsentRepository;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Members as the admin portal manages them: list, read, and change status, plan and role.
 *
 * <p>An Admin cannot suspend or demote themselves ({@code admin-self-change}); changing their own plan is
 * allowed. The last active Admin is protected by {@link MemberAccounts#change}. Each field that actually
 * changed writes its own audit row with the before and after value. Suspension also ends any live support
 * session for that member.
 */
@Service
public class AdminMemberService {

    private final MemberAccounts accounts;
    private final SupportAccessConsentRepository consents;
    private final ImpersonationService impersonations;
    private final AuditLog audit;

    AdminMemberService(
            MemberAccounts accounts,
            SupportAccessConsentRepository consents,
            ImpersonationService impersonations,
            AuditLog audit) {
        this.accounts = accounts;
        this.consents = consents;
        this.impersonations = impersonations;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<AdminMemberView> search(String query, AccountStatus status, AccountPlan plan, AccountRole role) {
        List<MemberAccount> members = accounts.search(query, status, plan, role);
        Set<UUID> consenting =
                members.isEmpty()
                        ? Set.of()
                        : new HashSet<>(consents.findConsentingAmong(members.stream().map(MemberAccount::id).toList()));
        return members.stream()
                .map(member -> new AdminMemberView(member, consenting.contains(member.id())))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminMemberView get(UUID memberId) {
        MemberAccount member =
                accounts.find(memberId)
                        .orElseThrow(() -> new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail()));
        return withConsent(member);
    }

    @Transactional
    public AdminMemberView change(
            UUID adminId, UUID memberId, AccountStatus status, AccountPlan plan, AccountRole role) {
        if (adminId.equals(memberId)
                && ((status != null && status != AccountStatus.ACTIVE)
                        || (role != null && role != AccountRole.ADMIN))) {
            throw new ApiException(ProblemType.ADMIN_SELF_CHANGE, ProblemType.ADMIN_SELF_CHANGE.safeDetail());
        }
        AccountChange change = accounts.change(memberId, status, plan, role);
        MemberAccount before = change.before();
        MemberAccount after = change.after();
        auditIfChanged(AuditEventType.MEMBER_STATUS_CHANGED, adminId, memberId, before.status(), after.status());
        auditIfChanged(AuditEventType.MEMBER_PLAN_CHANGED, adminId, memberId, before.plan(), after.plan());
        auditIfChanged(AuditEventType.MEMBER_ROLE_CHANGED, adminId, memberId, before.role(), after.role());
        if (before.status() == AccountStatus.ACTIVE && after.status() == AccountStatus.SUSPENDED) {
            impersonations.endLiveSessionsOf(memberId, ImpersonationEndCause.REVOKED);
        }
        if (before.isActiveAdmin() && !after.isActiveAdmin()) {
            impersonations.endLiveSessionsStartedBy(memberId);
        }
        return withConsent(after);
    }

    private void auditIfChanged(AuditEventType type, UUID adminId, UUID memberId, Enum<?> from, Enum<?> to) {
        if (!Objects.equals(from, to)) {
            audit.record(type, adminId, memberId, Map.of("from", from.name(), "to", to.name()));
        }
    }

    private AdminMemberView withConsent(MemberAccount member) {
        return new AdminMemberView(member, impersonations.hasConsent(member.id()));
    }

    public record AdminMemberView(MemberAccount account, boolean supportAccessConsent) {}
}
