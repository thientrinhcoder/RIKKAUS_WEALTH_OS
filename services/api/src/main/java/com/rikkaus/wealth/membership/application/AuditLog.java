package com.rikkaus.wealth.membership.application;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/**
 * Writes and reads the append-only audit trail.
 *
 * <p><strong>What a row may hold</strong> is decided here and nowhere else: identifiers, the event type, and
 * for a request made during a support session its method, path <em>template</em> and status. Never a token,
 * a request or response body, a query value, an impersonation reason or a financial figure. The {@code
 * detail} member carries only small, non-sensitive facts such as {@code {"from":"FREE","to":"PAID"}}.
 *
 * <p>Plain JDBC rather than JPA: the table is insert-and-query only, and {@code detail} is {@code jsonb},
 * which is simplest to write as a cast parameter.
 *
 * <p>Most events are written in the caller's transaction, so an action and its audit row commit or roll
 * back together. Two kinds are written in a transaction of their own: a refusal, because the request then
 * fails and would roll the row back, and a support-session request, because it is recorded after the
 * response is decided, outside any transaction.
 */
@Service
public class AuditLog {

    private static final Logger log = LoggerFactory.getLogger(AuditLog.class);

    private static final TypeReference<Map<String, Object>> DETAIL_TYPE = new TypeReference<>() {};

    private final NamedParameterJdbcTemplate jdbc;
    private final ObjectMapper objectMapper;
    private final Clock clock;
    private final TransactionTemplate independentTransaction;

    AuditLog(
            NamedParameterJdbcTemplate jdbc,
            ObjectMapper objectMapper,
            Clock clock,
            PlatformTransactionManager transactionManager) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
        this.clock = clock;
        this.independentTransaction = new TransactionTemplate(transactionManager);
        this.independentTransaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    /** Records an event in the caller's transaction. */
    public void record(AuditEventType type, UUID actorId, UUID subjectId, Map<String, ?> detail) {
        insert(type, actorId, subjectId, null, null, null, null, detail);
    }

    /** Records an event in a transaction of its own, for a refusal that the request then fails with. */
    public void recordIndependently(
            AuditEventType type, UUID actorId, UUID subjectId, Map<String, ?> detail) {
        independentTransaction.executeWithoutResult(
                status -> insert(type, actorId, subjectId, null, null, null, null, detail));
    }

    /** Records an event tied to a support session, in the caller's transaction. */
    public void recordForSession(
            AuditEventType type, UUID actorId, UUID subjectId, UUID sessionId, Map<String, ?> detail) {
        insert(type, actorId, subjectId, sessionId, null, null, null, detail);
    }

    /**
     * Records one request made during a support session. Never throws: the response has already been
     * decided, and a failure to audit is logged for the operator instead.
     */
    public void recordRequest(
            UUID adminId, UUID memberId, UUID sessionId, String method, String pathTemplate, int status) {
        try {
            independentTransaction.executeWithoutResult(
                    tx ->
                            insert(
                                    AuditEventType.IMPERSONATION_REQUEST,
                                    adminId,
                                    memberId,
                                    sessionId,
                                    method,
                                    pathTemplate,
                                    status,
                                    Map.of()));
        } catch (RuntimeException e) {
            log.error("Could not audit a support-session request in session {}", sessionId, e);
        }
    }

    /** How many requests a support session made, for the member's history. */
    public Map<UUID, Integer> requestCounts(List<UUID> sessionIds) {
        if (sessionIds.isEmpty()) {
            return Map.of();
        }
        Map<UUID, Integer> counts = new java.util.HashMap<>();
        jdbc.query(
                "SELECT impersonation_session_id, count(*) AS requests FROM wealth.audit_events "
                        + "WHERE type = 'IMPERSONATION_REQUEST' AND impersonation_session_id IN (:ids) "
                        + "GROUP BY impersonation_session_id",
                Map.of("ids", sessionIds),
                row -> {
                    counts.put(row.getObject("impersonation_session_id", UUID.class), row.getInt("requests"));
                });
        return counts;
    }

    /** The admin portal's audit view, newest first. Every filter is optional. */
    public Page<AuditEntry> search(
            AuditEventType type, UUID memberId, Instant from, Instant to, int page, int size) {
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        MapSqlParameterSource params = new MapSqlParameterSource();
        if (type != null) {
            where.append(" AND type = :type");
            params.addValue("type", type.name());
        }
        if (memberId != null) {
            where.append(" AND (subject_user_id = :member OR actor_user_id = :member)");
            params.addValue("member", memberId);
        }
        if (from != null) {
            where.append(" AND occurred_at >= :from");
            params.addValue("from", Timestamp.from(from));
        }
        if (to != null) {
            where.append(" AND occurred_at < :to");
            params.addValue("to", Timestamp.from(to));
        }
        Long total =
                jdbc.queryForObject("SELECT count(*) FROM wealth.audit_events" + where, params, Long.class);
        params.addValue("limit", size);
        params.addValue("offset", (long) page * size);
        List<AuditEntry> items = new ArrayList<>();
        jdbc.query(
                "SELECT id, occurred_at, type, actor_user_id, subject_user_id, impersonation_session_id, "
                        + "http_method, path_template, outcome_status, detail::text AS detail "
                        + "FROM wealth.audit_events"
                        + where
                        + " ORDER BY occurred_at DESC, id LIMIT :limit OFFSET :offset",
                params,
                row -> {
                    items.add(
                            new AuditEntry(
                                    row.getObject("id", UUID.class),
                                    row.getTimestamp("occurred_at").toInstant(),
                                    AuditEventType.valueOf(row.getString("type")),
                                    row.getObject("actor_user_id", UUID.class),
                                    row.getObject("subject_user_id", UUID.class),
                                    row.getObject("impersonation_session_id", UUID.class),
                                    row.getString("http_method"),
                                    row.getString("path_template"),
                                    (Integer) row.getObject("outcome_status"),
                                    objectMapper.readValue(row.getString("detail"), DETAIL_TYPE)));
                });
        return new PageImpl<>(items, PageRequest.of(page, size), total == null ? 0 : total);
    }

    private void insert(
            AuditEventType type,
            UUID actorId,
            UUID subjectId,
            UUID sessionId,
            String method,
            String pathTemplate,
            Integer status,
            Map<String, ?> detail) {
        jdbc.update(
                "INSERT INTO wealth.audit_events (id, occurred_at, actor_user_id, subject_user_id, type, "
                        + "impersonation_session_id, http_method, path_template, outcome_status, detail) "
                        + "VALUES (:id, :occurredAt, :actor, :subject, :type, :session, :method, :path, :status, "
                        + "CAST(:detail AS jsonb))",
                new MapSqlParameterSource()
                        .addValue("id", UUID.randomUUID())
                        .addValue("occurredAt", Timestamp.from(clock.instant()))
                        .addValue("actor", actorId)
                        .addValue("subject", subjectId)
                        .addValue("type", type.name())
                        .addValue("session", sessionId)
                        .addValue("method", method)
                        .addValue("path", pathTemplate)
                        .addValue("status", status)
                        .addValue("detail", objectMapper.writeValueAsString(detail == null ? Map.of() : detail)));
    }

    /** One audit row as the admin portal reads it. */
    public record AuditEntry(
            UUID id,
            Instant occurredAt,
            AuditEventType type,
            UUID actorId,
            UUID subjectId,
            UUID impersonationSessionId,
            String httpMethod,
            String pathTemplate,
            Integer outcomeStatus,
            Map<String, Object> detail) {}
}
