package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.identity.google.GoogleIdentity;
import com.rikkaus.wealth.membership.application.AuditEventType;
import com.rikkaus.wealth.membership.application.AuditLog;
import com.rikkaus.wealth.membership.application.InvitationService;
import com.rikkaus.wealth.membership.application.InvitationService.PendingInvitation;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.time.Clock;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Who may sign in, decided once for every sign-in path — Google and the local development sign-in alike.
 *
 * <ul>
 *   <li>A first sign-in needs a verified email that is on the bootstrap list (account created as {@code
 *       ADMIN}) or has a pending invitation (created as {@code MEMBER} on the invitation's plan). Anything
 *       else is 403 {@code invitation-required} and no account row is written.
 *   <li>A returning account that is suspended is 403 {@code account-suspended}. One whose verified email is
 *       now on the bootstrap list is promoted; nothing here ever demotes.
 * </ul>
 *
 * <p>Every promotion writes one {@code BOOTSTRAP_PROMOTION} audit row with no actor and the reason {@code
 * bootstrap}. Log lines name no address: an email is personal data, and the refusal reason is enough to
 * investigate.
 */
@Service
public class SignInAdmission {

    private static final Logger log = LoggerFactory.getLogger(SignInAdmission.class);

    private final BootstrapAdminProperties bootstrap;
    private final InvitationService invitations;
    private final AuditLog audit;
    private final Clock clock;

    SignInAdmission(
            BootstrapAdminProperties bootstrap, InvitationService invitations, AuditLog audit, Clock clock) {
        this.bootstrap = bootstrap;
        this.invitations = invitations;
        this.audit = audit;
        this.clock = clock;
    }

    /** The terms of a first sign-in, or {@code invitation-required}. */
    public NewAccountTerms admitNewAccount(GoogleIdentity identity) {
        if (!identity.emailVerified()) {
            log.warn("First sign-in refused: the Google email is not verified");
            throw invitationRequired();
        }
        if (bootstrap.matches(identity.email())) {
            return new NewAccountTerms(AccountRole.ADMIN, AccountPlan.FREE, null);
        }
        PendingInvitation invitation =
                invitations
                        .findPending(identity.email())
                        .orElseThrow(
                                () -> {
                                    log.warn("First sign-in refused: no pending invitation for the address");
                                    return invitationRequired();
                                });
        return new NewAccountTerms(AccountRole.MEMBER, invitation.plan(), invitation.id());
    }

    /** Completes a first sign-in once the account row exists. */
    public void accountCreated(UserAccount user, NewAccountTerms terms) {
        if (terms.invitationId() == null) {
            recordPromotion(user.getId());
        } else {
            invitations.markAccepted(terms.invitationId(), user.getId());
        }
    }

    /** Applies the rules to a returning account, before its profile is refreshed. */
    public void returningAccount(UserAccount user, GoogleIdentity identity) {
        if (!user.isActive()) {
            log.warn("Sign-in refused: account {} is suspended", user.getId());
            throw new ApiException(ProblemType.ACCOUNT_SUSPENDED, ProblemType.ACCOUNT_SUSPENDED.safeDetail());
        }
        promoteIfBootstrap(user, identity);
    }

    /** Upgrade-only promotion for a verified address on the bootstrap list. */
    public void promoteIfBootstrap(UserAccount user, GoogleIdentity identity) {
        if (identity.emailVerified()
                && bootstrap.matches(identity.email())
                && user.promoteToAdmin(clock.instant())) {
            recordPromotion(user.getId());
        }
    }

    private void recordPromotion(UUID userId) {
        log.info("Account {} promoted to Admin by the bootstrap list", userId);
        audit.record(AuditEventType.BOOTSTRAP_PROMOTION, null, userId, Map.of("reason", "bootstrap"));
    }

    private static ApiException invitationRequired() {
        return new ApiException(ProblemType.INVITATION_REQUIRED, ProblemType.INVITATION_REQUIRED.safeDetail());
    }

    /**
     * How a first sign-in creates its account.
     *
     * @param invitationId the invitation being accepted, or null when the bootstrap list admitted it
     */
    public record NewAccountTerms(AccountRole role, AccountPlan plan, UUID invitationId) {}
}
