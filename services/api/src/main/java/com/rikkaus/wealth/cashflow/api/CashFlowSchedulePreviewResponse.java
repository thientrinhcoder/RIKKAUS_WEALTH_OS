package com.rikkaus.wealth.cashflow.api;

import com.rikkaus.wealth.cashflow.domain.CashFlowSchedule;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.util.List;

/**
 * The first occurrences of a rule that is not saved yet. There is no entry, so an occurrence carries
 * no {@code sourceEntryId}, amount or category: the form already holds those.
 */
@Schema(description = "The first occurrences of a recurring rule that is not saved yet.")
public record CashFlowSchedulePreviewResponse(
        @Schema(description = "The occurrences, earliest first. The first is always the effective date.")
                List<Occurrence> occurrences,
        @Schema(
                        description =
                                "True when the series has more occurrences after the last one listed: it has no end date,"
                                        + " or its end date is later.",
                        example = "true")
                boolean continues) {

    /** One date of the previewed rule. */
    @Schema(name = "CashFlowSchedulePreviewOccurrence", description = "One date of a previewed rule.")
    public record Occurrence(
            @Schema(description = "The calendar date the occurrence falls on.", example = "2026-02-28")
                    LocalDate occurrenceDate,
            @Schema(description = "The occurrence's position in the series; 1 is the effective date.", example = "2")
                    int sequence,
            @Schema(
                            description =
                                    "True when the rule's day of month does not exist in this month, so the occurrence"
                                            + " was moved back to the month's last day.",
                            example = "true")
                    boolean shiftedToMonthEnd) {}

    static CashFlowSchedulePreviewResponse of(CashFlowSchedule.Preview preview) {
        return new CashFlowSchedulePreviewResponse(
                preview.dates().stream()
                        .map(date -> new Occurrence(date.date(), date.sequence(), date.shiftedToMonthEnd()))
                        .toList(),
                preview.continues());
    }
}
