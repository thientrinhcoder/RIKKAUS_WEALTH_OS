package com.rikkaus.wealth.membership.application;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.membership.domain.ImpersonationEndCause;
import com.rikkaus.wealth.membership.domain.ImpersonationSession;
import com.rikkaus.wealth.membership.domain.SupportAccessConsent;
import com.rikkaus.wealth.membership.domain.SupportAccessConsentRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The member's side of support access: their consent, any session live right now, and every past one.
 *
 * <p>Withdrawing consent ends a live session in the same transaction, so the very next request the Admin
 * makes is refused.
 */
@Service
public class SupportAccessService {

    private final SupportAccessConsentRepository consents;
    private final ImpersonationService impersonations;
    private final MemberAccounts accounts;
    private final AuditLog audit;
    private final Clock clock;

    SupportAccessService(
            SupportAccessConsentRepository consents,
            ImpersonationService impersonations,
            MemberAccounts accounts,
            AuditLog audit,
            Clock clock) {
        this.consents = consents;
        this.impersonations = impersonations;
        this.accounts = accounts;
        this.audit = audit;
        this.clock = clock;
    }

    @Transactional
    public SupportAccessView recordConsent(UUID actorId, UUID memberId, boolean granted, ConsentSource source) {
        consents.save(SupportAccessConsent.record(memberId, granted, source.name(), clock.instant()));
        audit.record(
                AuditEventType.SUPPORT_CONSENT_CHANGED,
                actorId,
                memberId,
                Map.of("granted", granted, "source", source.name()));
        if (!granted) {
            impersonations.endLiveSessionsOf(memberId, ImpersonationEndCause.CONSENT_WITHDRAWN);
        }
        return view(memberId);
    }

    @Transactional(readOnly = true)
    public SupportAccessView view(UUID memberId) {
        Optional<SupportAccessConsent> latest = consents.findFirstByUserIdOrderByRecordedAtDescIdDesc(memberId);
        Optional<ActiveSession> active =
                impersonations
                        .liveSessionOf(memberId)
                        .map(
                                session ->
                                        new ActiveSession(
                                                session.getId(),
                                                displayNameOf(session.getAdminUserId()),
                                                session.getStartedAt(),
                                                session.getExpiresAt()));
        return new SupportAccessView(
                latest.map(SupportAccessConsent::isGranted).orElse(false),
                latest.map(SupportAccessConsent::getRecordedAt).orElse(null),
                active.orElse(null));
    }

    @Transactional(readOnly = true)
    public List<HistoryEntry> history(UUID memberId) {
        List<ImpersonationSession> sessions = impersonations.historyOf(memberId);
        List<UUID> ids = sessions.stream().map(ImpersonationSession::getId).toList();
        Map<UUID, Integer> requestCounts = audit.requestCounts(ids);
        Map<UUID, MemberAccount> admins =
                accounts.findAll(sessions.stream().map(ImpersonationSession::getAdminUserId).distinct().toList());
        Instant now = clock.instant();
        return sessions.stream()
                .map(
                session -> {
                    boolean expiredUnnoticed = !session.hasEnded() && session.hasExpiredAt(now);
                    return new HistoryEntry(
                            session.getId(),
                            Optional.ofNullable(admins.get(session.getAdminUserId()))
                                    .map(MemberAccount::displayName)
                                    .orElse(null),
                            session.getReason(),
                            session.getStartedAt(),
                            expiredUnnoticed ? session.getExpiresAt() : session.getEndedAt(),
                            expiredUnnoticed
                                    ? ImpersonationEndCause.EXPIRED
                                    : session.getEndCause(),
                            requestCounts.getOrDefault(session.getId(), 0));
                })
                .toList();
    }

    private String displayNameOf(UUID userId) {
        return accounts.find(userId).map(MemberAccount::displayName).orElse(null);
    }

    public record SupportAccessView(boolean consentGranted, Instant consentRecordedAt, ActiveSession activeSession) {}

    public record ActiveSession(UUID sessionId, String adminDisplayName, Instant startedAt, Instant expiresAt) {}

    /** One past or live support session, as the member sees it. */
    public record HistoryEntry(
            UUID sessionId,
            String adminDisplayName,
            String reason,
            Instant startedAt,
            Instant endedAt,
            ImpersonationEndCause endCause,
            int requestCount) {}
}
