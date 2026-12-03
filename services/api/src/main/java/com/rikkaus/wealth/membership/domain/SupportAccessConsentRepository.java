package com.rikkaus.wealth.membership.domain;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** Append-only: there is no update and no delete. */
public interface SupportAccessConsentRepository extends Repository<SupportAccessConsent, UUID> {

    Optional<SupportAccessConsent> findFirstByUserIdOrderByRecordedAtDescIdDesc(UUID userId);

    /** The users among these whose latest answer is "yes", in one query, for a page of the member list. */
    @Query(
            value =
                    "SELECT user_id FROM (SELECT DISTINCT ON (user_id) user_id, granted "
                            + "FROM wealth.support_access_consents WHERE user_id IN (:ids) "
                            + "ORDER BY user_id, recorded_at DESC, id DESC) latest WHERE granted",
            nativeQuery = true)
    List<UUID> findConsentingAmong(@Param("ids") Collection<UUID> userIds);

    SupportAccessConsent save(SupportAccessConsent consent);
}
