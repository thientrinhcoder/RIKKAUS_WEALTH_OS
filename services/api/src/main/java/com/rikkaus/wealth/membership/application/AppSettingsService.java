package com.rikkaus.wealth.membership.application;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Operator switches, changed from the admin portal. Today there is one: {@code beta_all_access}.
 *
 * <p>Read from the database on every request that needs it, with no cache, so turning the switch off takes
 * effect on the next request without a restart. It is one primary-key lookup.
 */
@Service
public class AppSettingsService {

    static final String BETA_ALL_ACCESS = "beta_all_access";

    private final NamedParameterJdbcTemplate jdbc;
    private final AuditLog audit;
    private final Clock clock;

    AppSettingsService(NamedParameterJdbcTemplate jdbc, AuditLog audit, Clock clock) {
        this.jdbc = jdbc;
        this.audit = audit;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AppSettings read() {
        return jdbc.queryForObject(
                "SELECT value, updated_at FROM wealth.app_settings WHERE key = :key",
                Map.of("key", BETA_ALL_ACCESS),
                (row, index) ->
                        new AppSettings(
                                Boolean.parseBoolean(row.getString("value")),
                                row.getTimestamp("updated_at").toInstant()));
    }

    public boolean betaAllAccess() {
        return read().betaAllAccess();
    }

    @Transactional
    public AppSettings setBetaAllAccess(UUID adminId, boolean enabled) {
        boolean before = read().betaAllAccess();
        jdbc.update(
                "UPDATE wealth.app_settings SET value = :value, updated_by = :admin, updated_at = :now "
                        + "WHERE key = :key",
                Map.of(
                        "value", Boolean.toString(enabled),
                        "admin", adminId,
                        "now", Timestamp.from(clock.instant()),
                        "key", BETA_ALL_ACCESS));
        audit.record(
                AuditEventType.SETTING_CHANGED,
                adminId,
                null,
                Map.of("key", BETA_ALL_ACCESS, "from", before, "to", enabled));
        return read();
    }

    public record AppSettings(boolean betaAllAccess, Instant updatedAt) {}
}
