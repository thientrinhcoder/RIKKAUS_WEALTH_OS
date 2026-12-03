package com.rikkaus.wealth.membership.api;

import static com.rikkaus.wealth.membership.api.AdminApiDocs.JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_JSON;
import static com.rikkaus.wealth.membership.api.AdminApiDocs.PROBLEM_SCHEMA_REF;

import com.rikkaus.wealth.membership.application.ConsentSource;
import com.rikkaus.wealth.membership.application.SupportAccessService;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The member's own view of support access: consent, the live session, and the history. */
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(ApiPaths.V1 + "/me/support-access")
class SupportAccessController {

    private final SupportAccessService supportAccess;

    SupportAccessController(SupportAccessService supportAccess) {
        this.supportAccess = supportAccess;
    }

    @Operation(summary = "Read support-access consent and any live session")
    @ApiResponse(
            responseCode = "200",
            description = "The consent and live session",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = SupportAccessResponse.class)))
    @ApiResponse(
            responseCode = "401",
            description = "No member access token, or it has expired",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping
    SupportAccessResponse read() {
        return SupportAccessResponse.of(supportAccess.view(CurrentUser.require()));
    }

    @Operation(
            summary = "Grant or withdraw support-access consent",
            description = "Withdrawing ends any live support session immediately. Refused during a support session.")
    @ApiResponse(
            responseCode = "200",
            description = "The consent after the change",
            content = @Content(mediaType = JSON, schema = @Schema(implementation = SupportAccessResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "`granted` is missing",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "403",
            description = "`impersonation-read-only`: sent during a support session",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PutMapping("/consent")
    SupportAccessResponse changeConsent(@Valid @RequestBody SupportAccessConsentRequest request) {
        UUID member = CurrentUser.require();
        return SupportAccessResponse.of(
                supportAccess.recordConsent(member, member, request.granted(), ConsentSource.SETTINGS));
    }

    @Operation(summary = "List support sessions on this member", description = "Newest first, including any live one.")
    @ApiResponse(
            responseCode = "200",
            description = "The sessions",
            content =
                    @Content(
                            mediaType = JSON,
                            array = @ArraySchema(schema = @Schema(implementation = SupportAccessEntryResponse.class))))
    @ApiResponse(
            responseCode = "401",
            description = "No member access token, or it has expired",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping("/history")
    List<SupportAccessEntryResponse> history() {
        return supportAccess.history(CurrentUser.require()).stream().map(SupportAccessEntryResponse::of).toList();
    }
}
