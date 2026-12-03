package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.HIDDEN_NOT_FOUND;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.membership.application.AdminMemberService;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.List;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Lists, reads and changes members. Admin session only. */
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(ApiPaths.V1 + "/admin/members")
class AdminMemberController {

    private final AdminMemberService members;

    AdminMemberController(AdminMemberService members) {
        this.members = members;
    }

    @Operation(
            summary = "List members",
            description =
                    "Every account, newest `joinedAt` first. `q` matches email or display name, "
                            + "case-insensitively. Filters combine.")
    @ApiResponse(
            responseCode = "200",
            description = "The members",
            content =
                    @Content(
                            mediaType = JSON,
                            array = @ArraySchema(schema = @Schema(implementation = AdminMemberResponse.class))))
    @ApiResponse(
            responseCode = "400",
            description = "A filter value is not one of the allowed values",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping
    List<AdminMemberResponse> list(
            @Parameter(description = "Part of an email or display name", example = "minh.anh")
                    @RequestParam(required = false)
                    @Nullable String q,
            @RequestParam(required = false) @Nullable AccountStatus status,
            @RequestParam(required = false) @Nullable AccountPlan plan,
            @RequestParam(required = false) @Nullable AccountRole role) {
        return members.search(q, status, plan, role).stream().map(AdminMemberResponse::of).toList();
    }

    @Operation(summary = "Read a member")
    @ApiResponse(
            responseCode = "200",
            description = "The member",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = AdminMemberResponse.class)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping("/{memberId}")
    AdminMemberResponse get(@PathVariable UUID memberId) {
        return AdminMemberResponse.of(members.get(memberId));
    }

    @Operation(
            summary = "Change a member's status, plan or role",
            description =
                    "Each changed field is recorded in the audit log. Suspending revokes the member's refresh "
                            + "tokens and ends any live support session. An Admin cannot suspend or demote "
                            + "themselves, and the last active Admin cannot be suspended or demoted.")
    @ApiResponse(
            responseCode = "200",
            description = "The member after the change",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = AdminMemberResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "A value is not one of the allowed values",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "409",
            description = "`admin-self-change` or `last-admin`",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PatchMapping("/{memberId}")
    AdminMemberResponse change(@PathVariable UUID memberId, @RequestBody ChangeMemberRequest request) {
        return AdminMemberResponse.of(
                members.change(
                        CurrentUser.requirePrincipal().userId(),
                        memberId,
                        request.status(),
                        request.plan(),
                        request.role()));
    }
}
