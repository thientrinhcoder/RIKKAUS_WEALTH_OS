package com.rikkaus.wealth.membership.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.repository.Repository;

public interface ImpersonationSessionRepository extends Repository<ImpersonationSession, UUID> {

    Optional<ImpersonationSession> findById(UUID id);

    /** Sessions not yet marked ended. Some may have expired without anyone noticing. */
    List<ImpersonationSession> findByMemberUserIdAndEndedAtIsNull(UUID memberUserId);

    List<ImpersonationSession> findByEndedAtIsNullAndExpiresAtLessThanEqual(java.time.Instant now);

    List<ImpersonationSession> findByMemberUserIdOrderByStartedAtDesc(UUID memberUserId);

    ImpersonationSession save(ImpersonationSession session);


    ImpersonationSession saveAndFlush(ImpersonationSession session);
}
