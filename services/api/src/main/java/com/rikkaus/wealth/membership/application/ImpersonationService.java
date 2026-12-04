package com.rikkaus.wealth.membership.application;

import com.rikkaus.wealth.identity.application.ImpersonationTokens;
import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.membership.domain.ImpersonationEndCause;
import com.rikkaus.wealth.membership.domain.ImpersonationSession;
import com.rikkaus.wealth.membership.domain.ImpersonationSessionRepository;
import com.rikkaus.wealth.membership.domain.SupportAccessConsent;
import com.rikkaus.wealth.membership.domain.SupportAccessConsentRepository;
import com.rikkaus.wealth.shared.account.AccountStatus;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Support sessions: an Admin viewing a member's data read-only, with the member's consent, for a reason,
 * for at most thirty minutes.
 *
 * <p>A session is checked on every request it makes ({@link #isLive}), so withdrawing consent, suspending
 * the member or pressing exit ends it on the next request rather than at token expiry. The reason is stored
 * for the member's history and never logged or put into an audit detail.
 */
@Service
public class ImpersonationService {

    static final Duration MAX_SESSION = Duration.ofMinutes(30);
    private static final int MIN_REASON = 5;
    private static final int MAX_REASON = 500;

    private static final Logger log = LoggerFactory.getLogger(ImpersonationService.class);

    private final ImpersonationSessionRepository sessions;
    private final SupportAccessConsentRepository consents;
    private final MemberAccounts accounts;
    private final ImpersonationTokens tokens;
    private final AuditLog audit;
    private final Clock clock;

    ImpersonationService(
            ImpersonationSessionRepository sessions,
            SupportAccessConsentRepository consents,
            MemberAccounts accounts,
            ImpersonationTokens tokens,
            AuditLog audit,
            Clock clock) {
        this.sessions = sessions;
        this.consents = consents;
        this.accounts = accounts;
        this.tokens = tokens;
        this.audit = audit;
        this.clock = clock;
    }

    @Transactional
    public StartedImpersonation start(UUID adminId, UUID memberId, String reason) {
        int length = reason.codePointCount(0, reason.length());
        if (length < MIN_REASON || length > MAX_REASON) {
            // Counted in characters, as the database CHECK counts them; @Size counts UTF-16 units and would
            // let three emoji through to a constraint violation.
            throw new ApiException(
                    ProblemType.VALIDATION_FAILED,
                    ProblemType.VALIDATION_FAILED.safeDetail(),
                    Map.of(
                            "errors",
                            List.of(
                                    Map.of(
                                            "field",
                                            "reason",
                                            "message",
                                            "must be between " + MIN_REASON + " and " + MAX_REASON + " characters"))));
        }
        if (adminId.equals(memberId)) {
            throw new ApiException(ProblemType.ADMIN_SELF_CHANGE, ProblemType.ADMIN_SELF_CHANGE.safeDetail());
        }
        MemberAccount member =
                accounts.find(memberId)
                        .orElseThrow(() -> new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail()));
        if (member.status() != AccountStatus.ACTIVE) {
            throw new ApiException(ProblemType.MEMBER_SUSPENDED, ProblemType.MEMBER_SUSPENDED.safeDetail());
        }
        if (!hasConsent(memberId)) {
            throw new ApiException(
                    ProblemType.SUPPORT_ACCESS_NOT_CONSENTED, ProblemType.SUPPORT_ACCESS_NOT_CONSENTED.safeDetail());
        }
        Instant now = clock.instant();
        // Flushed: the audit row below is written over JDBC and references the session by foreign key.
        ImpersonationSession session =
                sessions.saveAndFlush(ImpersonationSession.start(adminId, memberId, reason, now, now.plus(MAX_SESSION)));
        audit.recordForSession(AuditEventType.IMPERSONATION_STARTED, adminId, memberId, session.getId(), Map.of());
        log.info("Support session {} started by {} for {}", session.getId(), adminId, memberId);
        return new StartedImpersonation(
                session.getId(),
                tokens.issue(memberId, adminId, session.getId(), session.getExpiresAt()),
                Duration.between(now, session.getExpiresAt()),
                session.getExpiresAt(),
                member);
    }

    /**
     * Whether the session may serve one more request. A session found past its expiry is recorded as
     * {@code EXPIRED} here; one whose member is no longer active or no longer consents is ended with that
     * cause, in case the event that should have ended it did not.
     */
    @Transactional
    public boolean isLive(UUID sessionId) {
        Optional<ImpersonationSession> found = sessions.findById(sessionId);
        if (found.isEmpty() || found.get().hasEnded()) {
            return false;
        }
        ImpersonationSession session = found.get();
        if (session.hasExpiredAt(clock.instant())) {
            end(session, ImpersonationEndCause.EXPIRED);
            return false;
        }
        boolean memberActive =
                accounts.find(session.getMemberUserId())
                        .map(member -> member.status() == AccountStatus.ACTIVE)
                        .orElse(false);
        if (!memberActive) {
            end(session, ImpersonationEndCause.REVOKED);
            return false;
        }
        if (!hasConsent(session.getMemberUserId())) {
            end(session, ImpersonationEndCause.CONSENT_WITHDRAWN);
            return false;
        }
        // The Admin's standing is part of the session: a demoted or suspended Admin loses the member's
        // data on the next request, exactly as they lose the admin API.
        if (!accounts.isActiveAdmin(session.getAdminUserId())) {
            end(session, ImpersonationEndCause.REVOKED);
            return false;
        }
        return true;
    }

    /**
     * Records every live session past its expiry as {@code EXPIRED}. The token expires with the session,
     * so once it does the security filter refuses it before {@link #isLive} is ever asked; without this
     * sweep a session nobody touches again would stay open in the record forever.
     */
    @Scheduled(fixedDelayString = "PT1M", initialDelayString = "PT1M")
    @Transactional
    public void endExpiredSessions() {
        for (ImpersonationSession session :
                sessions.findByEndedAtIsNullAndExpiresAtLessThanEqual(clock.instant())) {
            end(session, ImpersonationEndCause.EXPIRED);
        }
    }

    /** The Admin pressed exit. */
    @Transactional
    public void exit(UUID sessionId) {
        sessions.findById(sessionId).ifPresent(session -> end(session, ImpersonationEndCause.EXITED));
    }

    /** Ends every live session an Admin started, when that Admin is demoted or suspended. */
    @Transactional
    public void endLiveSessionsStartedBy(UUID adminId) {
        Instant now = clock.instant();
        for (ImpersonationSession session : sessions.findByAdminUserIdAndEndedAtIsNull(adminId)) {
            end(session, session.hasExpiredAt(now) ? ImpersonationEndCause.EXPIRED : ImpersonationEndCause.REVOKED);
        }
    }

    /** Ends every live session of a member, for a suspension or a withdrawn consent. */
    @Transactional
    public void endLiveSessionsOf(UUID memberId, ImpersonationEndCause cause) {
        Instant now = clock.instant();
        for (ImpersonationSession session : sessions.findByMemberUserIdAndEndedAtIsNull(memberId)) {
            end(session, session.hasExpiredAt(now) ? ImpersonationEndCause.EXPIRED : cause);
        }
    }

    @Transactional(readOnly = true)
    public Optional<ImpersonationSession> liveSessionOf(UUID memberId) {
        Instant now = clock.instant();
        return sessions.findByMemberUserIdAndEndedAtIsNull(memberId).stream()
                .filter(session -> !session.hasExpiredAt(now))
                .findFirst();
    }

    @Transactional(readOnly = true)
    public List<ImpersonationSession> historyOf(UUID memberId) {
        return sessions.findByMemberUserIdOrderByStartedAtDesc(memberId);
    }

    boolean hasConsent(UUID memberId) {
        return consents.findFirstByUserIdOrderByRecordedAtDescIdDesc(memberId)
                .map(SupportAccessConsent::isGranted)
                .orElse(false);
    }

    private void end(ImpersonationSession session, ImpersonationEndCause cause) {
        if (sessions.markEnded(session.getId(), session.endTimeFor(cause, clock.instant()), cause) == 1) {
            audit.recordForSession(
                    AuditEventType.IMPERSONATION_ENDED,
                    session.getAdminUserId(),
                    session.getMemberUserId(),
                    session.getId(),
                    Map.of("endCause", cause.name()));
        }
    }

    /** A started session. The token exists only here and in the HTTP response. */
    public record StartedImpersonation(
            UUID sessionId, String accessToken, Duration expiresIn, Instant expiresAt, MemberAccount member) {}
}
