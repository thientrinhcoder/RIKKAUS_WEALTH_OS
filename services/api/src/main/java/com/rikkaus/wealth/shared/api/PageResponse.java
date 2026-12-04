package com.rikkaus.wealth.shared.api;

import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import org.springframework.data.domain.Page;

/**
 * One page of a list, in the shape every paged endpoint returns.
 *
 * <p>{@code page} is zero-based. {@code size} is the requested page size, so a client can tell a short last
 * page from a small page size. Collections are otherwise plain arrays; the admin audit log is the
 * first resource that grows without bound (one row per impersonated request), so it is the first paged
 * one.
 */
@Schema(description = "One page of results, newest first. `page` is zero-based.")
public record PageResponse<T>(
        List<T> items,
        @Schema(example = "0") int page,
        @Schema(example = "50") int size,
        @Schema(example = "37") long totalItems,
        @Schema(example = "2") int totalPages) {

    public static final int DEFAULT_SIZE = 50;
    public static final int MAX_SIZE = 200;

    public static <S, T> PageResponse<T> of(Page<S> page, Function<S, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }

    /**
     * Validates paging parameters, applying the defaults. A negative page or a size outside 1..{@value
     * #MAX_SIZE} is a {@code validation-failed} naming the field, rather than a silently clamped value.
     */
    public static int[] paging(Integer page, Integer size) {
        int resolvedPage = page == null ? 0 : page;
        int resolvedSize = size == null ? DEFAULT_SIZE : size;
        List<Map<String, String>> errors = new ArrayList<>();
        if (resolvedPage < 0) {
            errors.add(Map.of("field", "page", "message", "must be greater than or equal to 0"));
        }
        if (resolvedSize < 1 || resolvedSize > MAX_SIZE) {
            errors.add(Map.of("field", "size", "message", "must be between 1 and " + MAX_SIZE));
        }
        if (!errors.isEmpty()) {
            throw new ApiException(
                    ProblemType.VALIDATION_FAILED, ProblemType.VALIDATION_FAILED.safeDetail(), Map.of("errors", errors));
        }
        return new int[] {resolvedPage, resolvedSize};
    }
}
