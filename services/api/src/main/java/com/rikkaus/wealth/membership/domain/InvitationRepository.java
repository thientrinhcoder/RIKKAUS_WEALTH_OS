package com.rikkaus.wealth.membership.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.repository.Repository;

/** Invitation persistence. No deletion: a revoked invitation is history the audit trail refers to. */
public interface InvitationRepository extends Repository<Invitation, UUID> {

    Optional<Invitation> findById(UUID id);

    Optional<Invitation> findByEmailNormalizedAndStatus(String emailNormalized, InvitationStatus status);

    List<Invitation> findAllByOrderByCreatedAtDesc();

    List<Invitation> findByStatusOrderByCreatedAtDesc(InvitationStatus status);

    Invitation save(Invitation invitation);
}
