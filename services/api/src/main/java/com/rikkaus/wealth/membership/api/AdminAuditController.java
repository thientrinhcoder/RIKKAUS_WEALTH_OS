package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.HIDDEN_NOT_FOUND;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.membership.application.AuditEventType;
import com.rikkaus.wealth.membership.application.AuditLog;
import com.rikkaus.wealth.membership.application.AuditLog.AuditEntry;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.api.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.time.Instant;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Reads the audit log. Admin session only. */
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(ApiPaths.V1 + "/admin/audit-events")
class AdminAuditController {

    private final AuditLog audit;
    private final MemberAccounts accounts;

    AdminAuditController(AuditLog audit, MemberAccounts accounts) {
        this.audit = audit;
        this.accounts = accounts;
    }

    @Operation(
            summary = "Read the audit log",
            description =
                    "Newest first, one page at a time. `memberId` matches the row's actor or subject. `from` is "
                            + "inclusive and `to` exclusive. The only paged collection: it grows with every "
                            + "request made during a support session.")
    @ApiResponse(
            responseCode = "200",
            description = "One page of audit rows",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = AuditEventPage.class)))
    @ApiResponse(
            responseCode = "400",
            description = "`page` is negative, `size` is outside 1–200, or a filter is malformed",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping
    PageResponse<AuditEventResponse> search(
            @RequestParam(required = false) @Nullable AuditEventType type,
            @RequestParam(required = false) @Nullable UUID memberId,
            @Parameter(example = "2026-12-01T00:00:00Z") @RequestParam(required = false) @Nullable Instant from,
            @Parameter(example = "2026-12-04T00:00:00Z") @RequestParam(required = false) @Nullable Instant to,
            @Parameter(description = "Zero-based page", example = "0") @RequestParam(required = false) @Nullable Integer page,
            @Parameter(description = "Rows per page, 1–200. Default 50.", example = "50")
                    @RequestParam(required = false)
                    @Nullable Integer size) {
        int[] paging = PageResponse.paging(page, size);
        Page<AuditEntry> entries = audit.search(type, memberId, from, to, paging[0], paging[1]);
        Map<UUID, MemberAccount> names =
                accounts.findAll(
                        entries.stream()
                                .flatMap(entry -> Stream.of(entry.actorId(), entry.subjectId()))
                                .filter(Objects::nonNull)
                                .distinct()
                                .toList());
        return PageResponse.of(entries, entry -> AuditEventResponse.of(entry, names));
    }

    /** Documents the concrete page type; the generic record would otherwise appear as an untyped object. */
    @Schema(name = "AuditEventPage", description = "One page of audit rows. `page` is zero-based.")
    record AuditEventPage(
            java.util.List<AuditEventResponse> items,
            @Schema(example = "0") int page,
            @Schema(example = "50") int size,
            @Schema(example = "42") long totalItems,
            @Schema(example = "1") int totalPages) {}
}
