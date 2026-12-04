package com.rikkaus.wealth.membership.application;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.membership.domain.Invitation;
import com.rikkaus.wealth.membership.domain.InvitationRepository;
import com.rikkaus.wealth.membership.domain.InvitationStatus;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Invitations: who may sign in for the first time, and on which plan.
 *
 * <p>An address can have one pending invitation, and an address that already belongs to an account cannot
 * be invited — both are 409, so an Admin learns the state instead of creating a duplicate. Accepting happens
 * at the invited person's first sign-in; revoking a pending invitation closes the door again.
 */
@Service
public class InvitationService {

    private final InvitationRepository invitations;
    private final MemberAccounts accounts;
    private final AuditLog audit;
    private final Clock clock;

    InvitationService(
            InvitationRepository invitations, MemberAccounts accounts, AuditLog audit, Clock clock) {
        this.invitations = invitations;
        this.accounts = accounts;
        this.audit = audit;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Optional<PendingInvitation> findPending(String email) {
        return invitations
                .findByEmailNormalizedAndStatus(Invitation.normalise(email), InvitationStatus.PENDING)
                .map(invitation -> new PendingInvitation(invitation.getId(), invitation.getPlan()));
    }

    /** Marks the invitation accepted by the account its first sign-in just created. */
    @Transactional
    public void markAccepted(UUID invitationId, UUID userId) {
        int accepted =
                invitations.acceptIfPending(
                        invitationId, userId, clock.instant(), InvitationStatus.PENDING, InvitationStatus.ACCEPTED);
        if (accepted == 0) {
            // Revoked between the sign-in reading it and now: the revocation stands, and the account this
            // sign-in was creating is rolled back with the refusal.
            throw new ApiException(ProblemType.INVITATION_REQUIRED, ProblemType.INVITATION_REQUIRED.safeDetail());
        }
        audit.record(
                AuditEventType.INVITATION_ACCEPTED, userId, userId, Map.of("invitationId", invitationId));
    }

    @Transactional
    public InvitationView create(UUID adminId, String email, AccountPlan plan) {
        String normalised = Invitation.normalise(email);
        if (invitations.findByEmailNormalizedAndStatus(normalised, InvitationStatus.PENDING).isPresent()) {
            throw new ApiException(ProblemType.INVITATION_EXISTS, ProblemType.INVITATION_EXISTS.safeDetail());
        }
        if (accounts.existsByEmail(normalised)) {
            throw new ApiException(ProblemType.MEMBER_EXISTS, ProblemType.MEMBER_EXISTS.safeDetail());
        }
        Invitation invitation;
        try {
            invitation = invitations.saveAndFlush(Invitation.create(normalised, plan, adminId, clock.instant()));
        } catch (DataIntegrityViolationException concurrentDuplicate) {
            // A second create for the same address raced past the check above; the partial unique index
            // on pending invitations is what refuses it.
            throw new ApiException(ProblemType.INVITATION_EXISTS, ProblemType.INVITATION_EXISTS.safeDetail());
        }
        audit.record(
                AuditEventType.INVITATION_CREATED,
                adminId,
                null,
                Map.of("invitationId", invitation.getId(), "plan", plan.name()));
        return views(List.of(invitation)).get(0);
    }

    @Transactional(readOnly = true)
    public List<InvitationView> list(InvitationStatus status) {
        return views(
                status == null
                        ? invitations.findAllByOrderByCreatedAtDesc()
                        : invitations.findByStatusOrderByCreatedAtDesc(status));
    }

    /** Revokes a pending invitation. Revoking one already revoked changes nothing and is not an error. */
    @Transactional
    public void revoke(UUID adminId, UUID invitationId) {
        Invitation invitation =
                invitations
                        .findById(invitationId)
                        .orElseThrow(() -> new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail()));
        switch (invitation.getStatus()) {
            case ACCEPTED ->
                    throw new ApiException(
                            ProblemType.INVITATION_ALREADY_ACCEPTED,
                            ProblemType.INVITATION_ALREADY_ACCEPTED.safeDetail());
            case REVOKED -> {
                return;
            }
            case PENDING -> {
                if (invitations.revokeIfPending(invitationId, InvitationStatus.PENDING, InvitationStatus.REVOKED)
                        == 0) {
                    // Accepted by a first sign-in between the read above and this statement.
                    throw new ApiException(
                            ProblemType.INVITATION_ALREADY_ACCEPTED,
                            ProblemType.INVITATION_ALREADY_ACCEPTED.safeDetail());
                }
                audit.record(
                        AuditEventType.INVITATION_REVOKED, adminId, null, Map.of("invitationId", invitationId));
            }
        }
    }

    private List<InvitationView> views(List<Invitation> rows) {
        Map<UUID, MemberAccount> inviters =
                accounts.findAll(
                        rows.stream().map(Invitation::getInvitedBy).filter(Objects::nonNull).distinct().toList());
        return rows.stream()
                .map(
                        invitation ->
                                new InvitationView(
                                        invitation.getId(),
                                        invitation.getEmailNormalized(),
                                        invitation.getPlan(),
                                        invitation.getStatus(),
                                        invitation.getCreatedAt(),
                                        Optional.ofNullable(invitation.getInvitedBy())
                                                .map(inviters::get)
                                                .map(MemberAccount::displayName)
                                                .orElse(null),
                                        invitation.getAcceptedAt()))
                .toList();
    }

    /** A pending invitation, as the sign-in rules need it. */
    public record PendingInvitation(UUID id, AccountPlan plan) {}

    /** An invitation as the admin portal shows it. */
    public record InvitationView(
            UUID id,
            String email,
            AccountPlan plan,
            InvitationStatus status,
            Instant invitedAt,
            String invitedBy,
            Instant acceptedAt) {}
}
