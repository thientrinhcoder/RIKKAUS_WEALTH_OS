package com.rikkaus.wealth.membership.domain;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface ImpersonationSessionRepository extends Repository<ImpersonationSession, UUID> {

    Optional<ImpersonationSession> findById(UUID id);

    /** Sessions not yet marked ended. Some may have expired without anyone noticing. */
    List<ImpersonationSession> findByMemberUserIdAndEndedAtIsNull(UUID memberUserId);

    List<ImpersonationSession> findByEndedAtIsNullAndExpiresAtLessThanEqual(Instant now);

    List<ImpersonationSession> findByAdminUserIdAndEndedAtIsNull(UUID adminUserId);

    /**
     * Ends a session that has not ended yet, in one conditional statement. Exit, expiry, a consent
     * withdrawal and a suspension can race to end the same session; only the one that changes the row gets
     * 1 back, so exactly one end is recorded and no cause overwrites another.
     */
    @Modifying(flushAutomatically = true)
    @Query(
            "UPDATE ImpersonationSession s SET s.endedAt = :endedAt, s.endCause = :cause "
                    + "WHERE s.id = :id AND s.endedAt IS NULL")
    int markEnded(
            @Param("id") UUID id,
            @Param("endedAt") Instant endedAt,
            @Param("cause") ImpersonationEndCause cause);

    List<ImpersonationSession> findByMemberUserIdOrderByStartedAtDesc(UUID memberUserId);

    ImpersonationSession save(ImpersonationSession session);


    ImpersonationSession saveAndFlush(ImpersonationSession session);
}
