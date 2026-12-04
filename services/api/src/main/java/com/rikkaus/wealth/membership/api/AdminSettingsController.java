package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.HIDDEN_NOT_FOUND;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.membership.application.AppSettingsService;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Reads and changes the operator switches. Admin session only. */
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(ApiPaths.V1 + "/admin/settings")
class AdminSettingsController {

    private final AppSettingsService settings;

    AdminSettingsController(AppSettingsService settings) {
        this.settings = settings;
    }

    @Operation(summary = "Read the operator switches")
    @ApiResponse(
            responseCode = "200",
            description = "The switches",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = SettingsResponse.class)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping
    SettingsResponse read() {
        return SettingsResponse.of(settings.read());
    }

    @Operation(
            summary = "Turn beta all-access on or off",
            description = "Takes effect on the next request. The change is recorded in the audit log.")
    @ApiResponse(
            responseCode = "200",
            description = "The switches after the change",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = SettingsResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "`enabled` is missing",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = HIDDEN_NOT_FOUND,
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PutMapping("/beta-all-access")
    SettingsResponse setBetaAllAccess(@Valid @RequestBody BetaAllAccessRequest request) {
        return SettingsResponse.of(
                settings.setBetaAllAccess(CurrentUser.requirePrincipal().userId(), request.enabled()));
    }
}
