package com.rikkaus.wealth.liabilities;

import com.rikkaus.wealth.identity.application.IdentityService.AuthenticatedSession;
import com.rikkaus.wealth.support.FinancialRecords;
import com.rikkaus.wealth.support.OwnershipContract;
import java.util.UUID;

/**
 * Another user cannot read or change a liability, over the real liabilities route.
 *
 * <p>Every assertion lives in {@link OwnershipContract}; this class only says how to create a record and
 * what a valid write looks like, so a refused write proves ownership rather than a validation failure.
 */
class LiabilityOwnershipIT extends OwnershipContract {

    @Override
    protected String createRecordOwnedBy(AuthenticatedSession owner) {
        UUID id = new FinancialRecords(restTemplate, authenticatedClient, objectMapper).createLiability(owner, "Vay mua nhà Vietcombank");
        return FinancialRecords.LIABILITIES + "/" + id;
    }

    @Override
    protected String pathOfARecordThatDoesNotExist() {
        return FinancialRecords.LIABILITIES + "/" + UUID.randomUUID();
    }

    @Override
    protected String writeBody() {
        return """
                {"name":"Đổi tên trái phép","outstandingBalance":1000000,"currency":"VND"}
                """;
    }
}
