package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.identity.domain.UserAccountRepository;
import com.rikkaus.wealth.membership.application.ConsentSource;
import com.rikkaus.wealth.membership.application.SupportAccessService;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.time.Clock;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The welcome screen's one action: accept the invitation and answer the support-access question.
 *
 * <p>The consent answer is recorded either way — declining is an answer too — and accepting happens once.
 * The row is locked so a double-submitted form cannot record two answers.
 */
@Service
public class InvitationAcceptanceService {

    private final UserAccountRepository users;
    private final SupportAccessService supportAccess;
    private final Clock clock;

    InvitationAcceptanceService(
            UserAccountRepository users, SupportAccessService supportAccess, Clock clock) {
        this.users = users;
        this.supportAccess = supportAccess;
        this.clock = clock;
    }

    @Transactional
    public UserAccount accept(UUID userId, boolean supportAccessConsent) {
        UserAccount user =
                users.findLockedById(userId)
                        .orElseThrow(
                                () -> new ApiException(ProblemType.UNAUTHORIZED, ProblemType.UNAUTHORIZED.safeDetail()));
        if (user.hasAcceptedInvitation()) {
            throw new ApiException(
                    ProblemType.INVITATION_ALREADY_ACCEPTED, ProblemType.INVITATION_ALREADY_ACCEPTED.safeDetail());
        }
        user.acceptInvitation(clock.instant());
        supportAccess.recordConsent(userId, userId, supportAccessConsent, ConsentSource.INVITATION);
        return users.save(user);
    }
}
