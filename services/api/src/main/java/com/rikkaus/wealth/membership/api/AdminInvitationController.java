package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.HIDDEN_NOT_FOUND;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.membership.application.InvitationService;
import com.rikkaus.wealth.membership.domain.InvitationStatus;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Creates, lists and revokes invitations. Admin session only. */
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(ApiPaths.V1 + "/admin/invitations")
class AdminInvitationController {

    private final InvitationService invitations;

    AdminInvitationController(InvitationService invitations) {
        this.invitations = invitations;
    }

    @Operation(summary = "List invitations", description = "Newest first, optionally filtered by status.")
    @ApiResponse(
            responseCode = "200",
            description = "The invitations",
            content =
                    @Content(
                            mediaType = JSON,
                            array = @ArraySchema(schema = @Schema(implementation = InvitationResponse.class))))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping
    List<InvitationResponse> list(@RequestParam(required = false) @Nullable InvitationStatus status) {
        return invitations.list(status).stream().map(InvitationResponse::of).toList();
    }

    @Operation(
            summary = "Invite an email address",
            description = "At most one pending invitation per address, and never for an address that already has an account.")
    @ApiResponse(
            responseCode = "201",
            description = "The invitation was created",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = InvitationResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "The email or plan is missing or invalid",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "409",
            description = "`invitation-exists` or `member-exists`",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PostMapping
    ResponseEntity<InvitationResponse> create(@Valid @RequestBody CreateInvitationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        InvitationResponse.of(
                                invitations.create(
                                        CurrentUser.requirePrincipal().userId(), request.email(), request.plan())));
    }

    @Operation(
            summary = "Revoke an invitation",
            description = "A pending invitation becomes `REVOKED`. Revoking one already revoked changes nothing.")
    @ApiResponse(responseCode = "204", description = "Revoked")
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "409",
            description = "`invitation-already-accepted`",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @DeleteMapping("/{invitationId}")
    ResponseEntity<Void> revoke(@PathVariable UUID invitationId) {
        invitations.revoke(CurrentUser.requirePrincipal().userId(), invitationId);
        return ResponseEntity.noContent().build();
    }
}
