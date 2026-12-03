package com.rikkaus.wealth.membership.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * One read-only support session: an Admin viewing a member's data, for a stated reason, for at most thirty
 * minutes.
 *
 * <p>The reason is shown to the member and to Admins and is never logged. A session ends once, and the
 * first cause wins: a session that expired and is then exited stays {@code EXPIRED}.
 */
@Entity
@Table(name = "impersonation_sessions", schema = "wealth")
public class ImpersonationSession {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "admin_user_id", nullable = false, updatable = false)
    private UUID adminUserId;

    @Column(name = "member_user_id", nullable = false, updatable = false)
    private UUID memberUserId;

    @Column(nullable = false, updatable = false)
    private String reason;

    @Column(name = "started_at", nullable = false, updatable = false)
    private Instant startedAt;

    @Column(name = "expires_at", nullable = false, updatable = false)
    private Instant expiresAt;

    @Column(name = "ended_at")
    private Instant endedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "end_cause")
    private ImpersonationEndCause endCause;

    /** Required by JPA. Not for application use. */
    protected ImpersonationSession() {}

    public static ImpersonationSession start(
            UUID adminUserId, UUID memberUserId, String reason, Instant now, Instant expiresAt) {
        ImpersonationSession session = new ImpersonationSession();
        session.id = UUID.randomUUID();
        session.adminUserId = adminUserId;
        session.memberUserId = memberUserId;
        session.reason = reason;
        session.startedAt = now;
        session.expiresAt = expiresAt;
        return session;
    }

    /** Ends the session if it has not ended. Returns whether this call ended it. */
    public boolean end(ImpersonationEndCause cause, Instant now) {
        if (endedAt != null) {
            return false;
        }
        this.endCause = cause;
        // An expired session ended when it expired, not when somebody noticed.
        this.endedAt = cause == ImpersonationEndCause.EXPIRED ? expiresAt : now;
        return true;
    }

    public boolean hasEnded() {
        return endedAt != null;
    }

    public boolean hasExpiredAt(Instant now) {
        return !now.isBefore(expiresAt);
    }

    public UUID getId() {
        return id;
    }

    public UUID getAdminUserId() {
        return adminUserId;
    }

    public UUID getMemberUserId() {
        return memberUserId;
    }

    public String getReason() {
        return reason;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public Instant getEndedAt() {
        return endedAt;
    }

    public ImpersonationEndCause getEndCause() {
        return endCause;
    }
}
