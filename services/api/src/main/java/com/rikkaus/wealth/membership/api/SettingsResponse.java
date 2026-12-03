package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.membership.application.AppSettingsService.AppSettings;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/** The operator switches. */
@Schema(name = "AppSettings", description = "Operator switches, read on every request.")
public record SettingsResponse(
        @Schema(
                        description = "While true, a FREE member can use every member feature.",
                        example = "true")
                boolean betaAllAccess,
        @Schema(example = "2026-12-03T09:15:00Z") Instant updatedAt) {

    static SettingsResponse of(AppSettings settings) {
        return new SettingsResponse(settings.betaAllAccess(), settings.updatedAt());
    }
}
