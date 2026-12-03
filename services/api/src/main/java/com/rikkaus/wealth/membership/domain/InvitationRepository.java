package com.rikkaus.wealth.membership.domain;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** Invitation persistence. No deletion: a revoked invitation is history the audit trail refers to. */
public interface InvitationRepository extends Repository<Invitation, UUID> {

    Optional<Invitation> findById(UUID id);

    Optional<Invitation> findByEmailNormalizedAndStatus(String emailNormalized, InvitationStatus status);

    List<Invitation> findAllByOrderByCreatedAtDesc();

    List<Invitation> findByStatusOrderByCreatedAtDesc(InvitationStatus status);

    Invitation saveAndFlush(Invitation invitation);

    /**
     * Accepts a pending invitation in one conditional statement, so an Admin's revocation that lands first
     * wins instead of being overwritten. Returns the number of rows changed: 0 means it is no longer
     * pending.
     */
    @Modifying(flushAutomatically = true)
    @Query(
            "UPDATE Invitation i SET i.status = :accepted, i.acceptedAt = :at, i.acceptedUserId = :userId "
                    + "WHERE i.id = :id AND i.status = :pending")
    int acceptIfPending(
            @Param("id") UUID id,
            @Param("userId") UUID userId,
            @Param("at") Instant at,
            @Param("pending") InvitationStatus pending,
            @Param("accepted") InvitationStatus accepted);

    /** Revokes a pending invitation in one conditional statement; 0 means it is no longer pending. */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE Invitation i SET i.status = :revoked WHERE i.id = :id AND i.status = :pending")
    int revokeIfPending(
            @Param("id") UUID id,
            @Param("pending") InvitationStatus pending,
            @Param("revoked") InvitationStatus revoked);
}
