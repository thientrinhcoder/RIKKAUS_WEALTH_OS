package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.membership.application.ImpersonationService;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import com.rikkaus.wealth.shared.security.CurrentUser;
import com.rikkaus.wealth.shared.security.CurrentUser.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * {@code POST /api/v1/me/impersonation/end}: the support banner's exit. The one write a support session may
 * make, and only with its own token.
 */
@RestController
@RequestMapping(ApiPaths.V1 + "/me/impersonation/end")
class ImpersonationEndController {

    private final ImpersonationService impersonations;

    ImpersonationEndController(ImpersonationService impersonations) {
        this.impersonations = impersonations;
    }

    @Operation(
            summary = "End the current support session",
            description = "Ends the session the impersonation token belongs to. The token stops working at once.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "204", description = "Ended")
    @ApiResponse(
            responseCode = "401",
            description = "Not an impersonation token, or the session already ended",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PostMapping
    ResponseEntity<Void> end() {
        AuthenticatedUser principal = CurrentUser.requirePrincipal();
        if (!principal.impersonation()) {
            throw new ApiException(ProblemType.UNAUTHORIZED, ProblemType.UNAUTHORIZED.safeDetail());
        }
        impersonations.exit(principal.impersonationSessionId());
        return ResponseEntity.noContent().build();
    }
}
