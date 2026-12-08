package com.rikkaus.wealth.cashflow.application;

import com.rikkaus.wealth.cashflow.domain.CashFlowRecurrence;
import com.rikkaus.wealth.cashflow.domain.CashFlowSchedule;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * A recurring rule that is not saved yet, and how many of its first occurrences to list.
 *
 * <p>Built from the raw query text for the same reason as {@link OccurrenceWindow}: every rejected
 * input is reported as {@code validation-failed} with an {@code errors} entry naming the field, and a
 * request with several mistakes is told about all of them at once. The rule follows the entry's own
 * constraints: the end date, when given, is not before the effective date.
 *
 * @param recurrence the cadence
 * @param effectiveDate the first occurrence, included
 * @param endDate the last day an occurrence may fall on, included, or {@code null}
 * @param count how many occurrences to list, 1 to {@link #MAX_COUNT}
 */
public record SchedulePreviewQuery(
        CashFlowRecurrence recurrence, LocalDate effectiveDate, LocalDate endDate, int count) {

    /** Occurrences listed when no count is sent: the design's shortest horizon. */
    public static final int DEFAULT_COUNT = 6;

    /** The design's longest horizon, twenty-four monthly occurrences. */
    public static final int MAX_COUNT = 24;

    private static final Pattern ISO_DATE = Pattern.compile("\\d{4}-\\d{2}-\\d{2}");
    private static final Pattern COUNT = Pattern.compile("\\d{1,3}");

    /** Validates every parameter and returns the query, or throws one {@code validation-failed}. */
    public static SchedulePreviewQuery of(
            String recurrenceText, String effectiveDateText, String endDateText, String countText) {
        List<Map<String, String>> errors = new ArrayList<>();
        CashFlowRecurrence recurrence = recurrence(recurrenceText, errors);
        LocalDate effectiveDate = date("effectiveDate", effectiveDateText, true, errors);
        LocalDate endDate = date("endDate", endDateText, false, errors);
        int count = count(countText, errors);

        if (effectiveDate != null && endDate != null && endDate.isBefore(effectiveDate)) {
            errors.add(error("endDate", "must not be before the effective date"));
        }
        if (!errors.isEmpty()) {
            throw new ApiException(
                    ProblemType.VALIDATION_FAILED,
                    ProblemType.VALIDATION_FAILED.safeDetail(),
                    Map.of("errors", List.copyOf(errors)));
        }
        return new SchedulePreviewQuery(recurrence, effectiveDate, endDate, count);
    }

    /** The rule's first occurrences. */
    public CashFlowSchedule.Preview preview() {
        return CashFlowSchedule.preview(recurrence, effectiveDate, endDate, count);
    }

    private static CashFlowRecurrence recurrence(String text, List<Map<String, String>> errors) {
        if (text == null || text.isBlank()) {
            errors.add(error("recurrence", "must be present"));
            return null;
        }
        for (CashFlowRecurrence value : CashFlowRecurrence.values()) {
            if (value.name().equals(text)) {
                return value;
            }
        }
        errors.add(error("recurrence", "must be one of MONTHLY, QUARTERLY, YEARLY"));
        return null;
    }

    private static LocalDate date(
            String field, String text, boolean required, List<Map<String, String>> errors) {
        if (text == null || text.isBlank()) {
            if (required) {
                errors.add(error(field, "must be present"));
            }
            return null;
        }
        if (ISO_DATE.matcher(text).matches()) {
            try {
                return LocalDate.parse(text);
            } catch (DateTimeParseException notACalendarDate) {
                // Reported below with the same message as a malformed value.
            }
        }
        errors.add(error(field, "must be a calendar date in the form YYYY-MM-DD"));
        return null;
    }

    private static int count(String text, List<Map<String, String>> errors) {
        if (text == null || text.isBlank()) {
            return DEFAULT_COUNT;
        }
        if (COUNT.matcher(text).matches()) {
            int value = Integer.parseInt(text);
            if (value >= 1 && value <= MAX_COUNT) {
                return value;
            }
        }
        errors.add(error("count", "must be a whole number from 1 to " + MAX_COUNT));
        return DEFAULT_COUNT;
    }

    private static Map<String, String> error(String field, String message) {
        return Map.of("field", field, "message", message);
    }
}
