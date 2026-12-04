package com.rikkaus.wealth.identity.api;

import com.rikkaus.wealth.identity.application.InvitationAcceptanceService;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * {@code POST /api/v1/me/invitation-acceptance}: the one member route reachable before the invitation is
 * accepted, apart from the session lifecycle.
 */
@RestController
@RequestMapping(ApiPaths.V1 + "/me/invitation-acceptance")
class InvitationAcceptanceController {

    private static final String PROBLEM_JSON = MediaType.APPLICATION_PROBLEM_JSON_VALUE;
    private static final String PROBLEM_SCHEMA_REF = "#/components/schemas/ProblemDetail";

    private final InvitationAcceptanceService acceptance;

    InvitationAcceptanceController(InvitationAcceptanceService acceptance) {
        this.acceptance = acceptance;
    }

    @Operation(
            summary = "Accept the invitation",
            description =
                    "Accepts the invitation shown on the welcome screen and records the member's answer to the "
                            + "support-access consent question, yes or no. Happens once; afterwards every member "
                            + "endpoint is reachable.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(
            responseCode = "200",
            description = "Accepted; the user now has `invitationAccepted: true`",
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AuthenticatedUserResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "`supportAccessConsent` is missing",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "401",
            description = "No member access token, or it has expired",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "403",
            description = "Sent during a support session, which is read-only",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "409",
            description = "The invitation was already accepted",
            content =
                    @Content(
                            mediaType = PROBLEM_JSON,
                            schema = @Schema(ref = PROBLEM_SCHEMA_REF),
                            examples =
                                    @ExampleObject(
                                            name = "already accepted",
                                            value =
                                                    """
                                                    {
                                                      "type": "urn:rikkaus:problem:invitation-already-accepted",
                                                      "title": "Invitation already accepted",
                                                      "status": 409,
                                                      "detail": "Invitation already accepted.",
                                                      "instance": "/api/v1/me/invitation-acceptance",
                                                      "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83"
                                                    }
                                                    """)))
    @PostMapping
    AuthenticatedUserResponse accept(@Valid @RequestBody InvitationAcceptanceRequest request) {
        return AuthenticatedUserResponse.of(
                acceptance.accept(CurrentUser.require(), request.supportAccessConsent()));
    }
}
