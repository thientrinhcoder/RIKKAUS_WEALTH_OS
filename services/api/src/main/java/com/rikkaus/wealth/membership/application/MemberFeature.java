package com.rikkaus.wealth.membership.application;

/**
 * A member-facing capability that a plan may or may not include.
 *
 * <p>A value type rather than an enum so a test can declare a feature of its own: no production feature is
 * paid-only yet — Free-plan limits are out of scope — so the {@code beta_all_access} switch is proven
 * against a test-only one.
 *
 * @param key a stable identifier, for logs and the 403 detail
 * @param paidOnly whether a FREE member needs {@code beta_all_access} to use it
 */
public record MemberFeature(String key, boolean paidOnly) {

    public static MemberFeature includedInEveryPlan(String key) {
        return new MemberFeature(key, false);
    }

    public static MemberFeature paidOnly(String key) {
        return new MemberFeature(key, true);
    }
}
