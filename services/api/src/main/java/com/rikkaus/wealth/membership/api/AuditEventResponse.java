package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.membership.application.AuditEventType;
import com.rikkaus.wealth.membership.application.AuditLog.AuditEntry;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** One audit row as the admin portal shows it. */
@Schema(name = "AuditEvent", description = "One audit row. Never holds a token, a reason or a financial value.")
public record AuditEventResponse(
        @Schema(example = "9c3f1e27-6a5b-4d80-b2e4-1f7a8c9d0e36") UUID id,
        @Schema(example = "2026-12-03T15:40:12Z") Instant occurredAt,
        @Schema(example = "IMPERSONATION_REQUEST") AuditEventType type,
        @Schema(description = "Who acted. Null for the system, such as a bootstrap promotion.") @Nullable AuditParty actor,
        @Schema(description = "Whom it concerned.") @Nullable AuditParty subject,
        @Schema(example = "5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48") @Nullable UUID impersonationSessionId,
        @Schema(example = "GET") @Nullable String httpMethod,
        @Schema(description = "The route template, never the concrete path or query.", example = "/api/v1/assets")
                @Nullable String pathTemplate,
        @Schema(example = "200") @Nullable Integer outcomeStatus,
        @Schema(description = "Event-specific fields, such as `from` and `to` for a change.") Map<String, Object> detail) {

    static AuditEventResponse of(AuditEntry entry, Map<UUID, MemberAccount> accounts) {
        return new AuditEventResponse(
                entry.id(),
                entry.occurredAt(),
                entry.type(),
                AuditParty.of(entry.actorId(), accounts),
                AuditParty.of(entry.subjectId(), accounts),
                entry.impersonationSessionId(),
                entry.httpMethod(),
                entry.pathTemplate(),
                entry.outcomeStatus(),
                entry.detail());
    }

    /** An account named in an audit row. */
    @Schema(name = "AuditParty", description = "An account named in an audit row.")
    public record AuditParty(
            @Schema(example = "6b1d2f4e-8a3c-4f0e-9d27-5c18e0a7b392") UUID id,
            @Schema(example = "Trịnh Thiện") @Nullable String displayName) {

        static @Nullable AuditParty of(@Nullable UUID id, Map<UUID, MemberAccount> accounts) {
            if (id == null) {
                return null;
            }
            MemberAccount account = accounts.get(id);
            return new AuditParty(id, account == null ? null : account.displayName());
        }
    }
}
