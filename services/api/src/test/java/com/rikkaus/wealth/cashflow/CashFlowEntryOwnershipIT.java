package com.rikkaus.wealth.cashflow;

import com.rikkaus.wealth.identity.application.IdentityService.AuthenticatedSession;
import com.rikkaus.wealth.support.FinancialRecords;
import com.rikkaus.wealth.support.OwnershipContract;
import java.util.UUID;

/**
 * Another user cannot read or change a cash-flow entry, over the real cash-flow route.
 *
 * <p>Every assertion lives in {@link OwnershipContract}; this class only says how to create a record and
 * what a valid write looks like, so a refused write proves ownership rather than a validation failure.
 */
class CashFlowEntryOwnershipIT extends OwnershipContract {

    @Override
    protected String createRecordOwnedBy(AuthenticatedSession owner) {
        UUID id = new FinancialRecords(restTemplate, authenticatedClient, objectMapper).createCashFlowEntry(owner, "Lương tháng");
        return FinancialRecords.CASH_FLOW_ENTRIES + "/" + id;
    }

    @Override
    protected String pathOfARecordThatDoesNotExist() {
        return FinancialRecords.CASH_FLOW_ENTRIES + "/" + UUID.randomUUID();
    }

    @Override
    protected String writeBody() {
        return """
                {"entryType":"EXPENSE","category":"LIVING_COSTS","amount":1000000,"currency":"VND","timing":"ONE_TIME","effectiveDate":"2026-10-01"}
                """;
    }
}
