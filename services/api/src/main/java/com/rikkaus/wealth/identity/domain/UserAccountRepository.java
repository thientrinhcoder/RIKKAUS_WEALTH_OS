package com.rikkaus.wealth.identity.domain;

import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * User persistence, declaring only the operations the slice uses.
 *
 * <p>Narrow for the same reason as {@link RefreshTokenRepository}: MVP 0 has no account-deletion
 * feature, so no deletion method should be reachable, and a lookup is always by the Google subject or
 * the primary key rather than by listing every user — except for the admin portal's member list, which is
 * searched and paged.
 */
public interface UserAccountRepository extends Repository<UserAccount, UUID> {

    Optional<UserAccount> findByGoogleSubject(String googleSubject);

    Optional<UserAccount> findById(UUID id);

    UserAccount save(UserAccount user);


    /** Saves and flushes at once, for when a JDBC write that follows must see the row. */

    UserAccount saveAndFlush(UserAccount user);

    @Query("SELECT count(u) > 0 FROM UserAccount u WHERE lower(u.email) = :email")
    boolean existsByNormalizedEmail(@Param("email") String normalizedEmail);

    /**
     * The admin portal's member list. {@code q} matches the email or either display name, ignoring case;
     * a null filter matches everything.
     */
    @Query(
            value =
                    "SELECT u FROM UserAccount u WHERE "
                            + "(:q IS NULL OR lower(u.email) LIKE :q ESCAPE '\\' OR lower(u.displayName) LIKE :q ESCAPE '\\' "
                            + "OR lower(u.preferredDisplayName) LIKE :q ESCAPE '\\') "
                            + "AND (:status IS NULL OR u.status = :status) "
                            + "AND (:plan IS NULL OR u.plan = :plan) "
                            + "AND (:role IS NULL OR u.role = :role) "
                            + "ORDER BY u.createdAt DESC, u.id")
    List<UserAccount> search(
            @Param("q") String containsPattern,
            @Param("status") AccountStatus status,
            @Param("plan") AccountPlan plan,
            @Param("role") AccountRole role);

    /**
     * Locks every active Admin row, in a fixed order so two callers cannot deadlock.
     *
     * <p>The last-admin rule reads this set and then changes one of its rows. Without the lock, two Admins
     * demoting each other at the same moment would each see the other still active and both succeed,
     * leaving none. PostgreSQL re-checks the filter after waiting, so the second caller sees the set as the
     * first one left it.
     */
    @Query(
            value =
                    "SELECT id FROM wealth.users WHERE role = 'ADMIN' AND status = 'ACTIVE' ORDER BY id FOR UPDATE",
            nativeQuery = true)
    List<UUID> lockActiveAdminIds();

    List<UserAccount> findByIdIn(Collection<UUID> ids);

    /** The row, locked for the rest of the transaction, so a double-submitted acceptance runs once. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM UserAccount u WHERE u.id = :id")
    Optional<UserAccount> findLockedById(@Param("id") UUID id);
}
