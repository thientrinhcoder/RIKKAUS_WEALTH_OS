package com.rikkaus.wealth.identity.api;

import com.rikkaus.wealth.identity.application.AdminSignInService;
import com.rikkaus.wealth.shared.api.ApiPaths;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The admin gate: a fresh Google sign-in turned into a separate, 15-minute admin session.
 *
 * <p>It lives under {@code /api/v1/auth/admin} rather than the admin API so it is reachable without an
 * admin token. Everyone who is not an active Admin gets the same {@code not-found} an unknown path gets,
 * and the attempt is recorded.
 */
@RestController
@RequestMapping(ApiPaths.V1 + "/auth/admin")
class AdminAuthenticationController {

    private static final String PROBLEM_JSON = MediaType.APPLICATION_PROBLEM_JSON_VALUE;
    private static final String PROBLEM_SCHEMA_REF = "#/components/schemas/ProblemDetail";

    private final AdminSignInService adminSignIn;

    AdminAuthenticationController(AdminSignInService adminSignIn) {
        this.adminSignIn = adminSignIn;
    }

    @Operation(
            summary = "Open an admin session",
            description =
                    "Exchanges a Google authorization code obtained with `prompt=login` and `max_age=0` for a "
                            + "15-minute admin token. The Google sign-in must be at most 5 minutes old. Anyone who "
                            + "is not an active Admin gets 404, exactly like an unknown path.")
    @ApiResponse(
            responseCode = "200",
            description = "The admin session was opened",
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AdminSessionResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "A field is missing, or the redirect URI is not allowlisted",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "401",
            description =
                    "Google rejected the code, or the Google sign-in is older than 5 minutes "
                            + "(`admin-reauthentication-required`)",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = "Not an active Admin",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PostMapping("/google")
    AdminSessionResponse signInWithGoogle(@Valid @RequestBody GoogleSignInRequest request) {
        return AdminSessionResponse.of(
                adminSignIn.signInWithGoogle(
                        request.authorizationCode(), request.codeVerifier(), request.redirectUri()));
    }

    @Operation(
            summary = "Close the admin session",
            description =
                    "Acknowledges sign-out. The admin token is stateless and short-lived, so the client "
                            + "discards it; nothing on the server outlives it.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "204", description = "Signed out")
    @ApiResponse(
            responseCode = "401",
            description = "No admin token, or it has expired",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PostMapping("/logout")
    ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }
}
