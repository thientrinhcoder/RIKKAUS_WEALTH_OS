package com.rikkaus.wealth.membership.domain;

import com.rikkaus.wealth.shared.account.AccountPlan;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

/**
 * Permission for one email address to sign in for the first time, on a given plan.
 *
 * <p>The address is stored normalised — trimmed and lower-cased — because Google may report it in any case
 * and the match must ignore case. Accepted and revoked invitations stay as history; only one may be pending
 * per address, which the database enforces with a partial unique index.
 */
@Entity
@Table(name = "invitations", schema = "wealth")
public class Invitation {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "email_normalized", nullable = false, updatable = false)
    private String emailNormalized;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private AccountPlan plan;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InvitationStatus status;

    @Column(name = "invited_by", updatable = false)
    private UUID invitedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "accepted_at")
    private Instant acceptedAt;

    @Column(name = "accepted_user_id")
    private UUID acceptedUserId;

    /** Required by JPA. Not for application use. */
    protected Invitation() {}

    public static Invitation create(String email, AccountPlan plan, UUID invitedBy, Instant now) {
        Invitation invitation = new Invitation();
        invitation.id = UUID.randomUUID();
        invitation.emailNormalized = normalise(email);
        invitation.plan = plan;
        invitation.status = InvitationStatus.PENDING;
        invitation.invitedBy = invitedBy;
        invitation.createdAt = now;
        return invitation;
    }

    public static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public void accept(UUID userId, Instant now) {
        this.status = InvitationStatus.ACCEPTED;
        this.acceptedUserId = userId;
        this.acceptedAt = now;
    }

    public void revoke() {
        this.status = InvitationStatus.REVOKED;
    }

    public UUID getId() {
        return id;
    }

    public String getEmailNormalized() {
        return emailNormalized;
    }

    public AccountPlan getPlan() {
        return plan;
    }

    public InvitationStatus getStatus() {
        return status;
    }

    public UUID getInvitedBy() {
        return invitedBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getAcceptedAt() {
        return acceptedAt;
    }
}
