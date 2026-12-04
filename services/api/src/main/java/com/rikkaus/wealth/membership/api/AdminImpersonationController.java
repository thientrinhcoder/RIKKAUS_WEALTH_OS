package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.HIDDEN_NOT_FOUND;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.membership.application.ImpersonationService;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Starts a read-only support session on a consenting member. Admin session only. */
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(ApiPaths.V1 + "/admin/members/{memberId}/impersonation")
class AdminImpersonationController {

    private final ImpersonationService impersonations;

    AdminImpersonationController(ImpersonationService impersonations) {
        this.impersonations = impersonations;
    }

    @Operation(
            summary = "Start a read-only support session",
            description =
                    "Issues a token of at most 30 minutes that reads the member's data and refuses every "
                            + "write. Needs the member's consent and an active member other than the Admin. Every "
                            + "request made with the token is recorded, and the member sees the session and the "
                            + "reason in their history.")
    @ApiResponse(
            responseCode = "201",
            description = "The session started",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = ImpersonationSessionResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "The reason is missing or not 5–500 characters",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "409",
            description = "`support-access-not-consented`, `member-suspended` or `admin-self-change`",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PostMapping
    ResponseEntity<ImpersonationSessionResponse> start(
            @PathVariable UUID memberId, @Valid @RequestBody StartImpersonationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        ImpersonationSessionResponse.of(
                                impersonations.start(
                                        CurrentUser.requirePrincipal().userId(), memberId, request.reason())));
    }
}
