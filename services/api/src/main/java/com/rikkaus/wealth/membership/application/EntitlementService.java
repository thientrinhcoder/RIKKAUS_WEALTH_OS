package com.rikkaus.wealth.membership.application;

import com.rikkaus.wealth.identity.application.MemberAccount;
import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * The one place that decides whether a member may use a feature.
 *
 * <p>{@code PAID} gets every feature. {@code FREE} gets every feature while {@code beta_all_access} is on,
 * and otherwise only the ones not marked paid-only. Both the plan and the switch are read per call, so an
 * Admin's change applies to the next request.
 */
@Service
public class EntitlementService {

    private final MemberAccounts accounts;
    private final AppSettingsService settings;

    EntitlementService(MemberAccounts accounts, AppSettingsService settings) {
        this.accounts = accounts;
        this.settings = settings;
    }

    public boolean isEnabled(UUID memberId, MemberFeature feature) {
        AccountPlan plan = accounts.find(memberId).map(MemberAccount::plan).orElse(AccountPlan.FREE);
        return plan == AccountPlan.PAID || !feature.paidOnly() || settings.betaAllAccess();
    }

    /** @throws ApiException 403 {@code forbidden}, naming the plan, when the feature is not included */
    public void require(UUID memberId, MemberFeature feature) {
        if (!isEnabled(memberId, feature)) {
            throw new ApiException(ProblemType.FORBIDDEN, "This feature is not included in the FREE plan.");
        }
    }
}
