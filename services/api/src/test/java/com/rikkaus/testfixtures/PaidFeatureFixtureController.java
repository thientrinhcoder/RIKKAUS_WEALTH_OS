package com.rikkaus.testfixtures;

import com.rikkaus.wealth.membership.application.EntitlementService;
import com.rikkaus.wealth.membership.application.MemberFeature;
import com.rikkaus.wealth.shared.security.CurrentUser;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * A route gated by a feature that exists only in tests.
 *
 * <p>No production feature is paid-only yet — Free-plan limits are out of scope — so the {@code
 * beta_all_access} switch can only be proven against a feature declared here. Outside the component-scan
 * root for the same reason as {@link ProblemFixtureController}: it must never leak into the published
 * contract. Imported only by the test that needs it.
 */
@RestController
@RequestMapping("/test-fixtures/paid-feature")
public class PaidFeatureFixtureController {

    /** Paid-only, and test-only. */
    static final MemberFeature TEST_PAID_FEATURE = MemberFeature.paidOnly("test-paid-feature");

    private final EntitlementService entitlements;

    PaidFeatureFixtureController(EntitlementService entitlements) {
        this.entitlements = entitlements;
    }

    @GetMapping
    Map<String, String> read() {
        entitlements.require(CurrentUser.require(), TEST_PAID_FEATURE);
        return Map.of("feature", TEST_PAID_FEATURE.key());
    }
}
