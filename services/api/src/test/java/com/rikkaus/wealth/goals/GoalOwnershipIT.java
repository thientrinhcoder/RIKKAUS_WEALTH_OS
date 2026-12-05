package com.rikkaus.wealth.goals;

import com.rikkaus.wealth.identity.application.IdentityService.AuthenticatedSession;
import com.rikkaus.wealth.support.FinancialRecords;
import com.rikkaus.wealth.support.OwnershipContract;
import java.util.UUID;

/**
 * Another user cannot read or change a goal, over the real goals route.
 *
 * <p>Every assertion lives in {@link OwnershipContract}; this class only says how to create a record and
 * what a valid write looks like, so a refused write proves ownership rather than a validation failure.
 */
class GoalOwnershipIT extends OwnershipContract {

    @Override
    protected String createRecordOwnedBy(AuthenticatedSession owner) {
        UUID id = new FinancialRecords(restTemplate, authenticatedClient, objectMapper).createGoal(owner, "Mua căn hộ");
        return FinancialRecords.GOALS + "/" + id;
    }

    @Override
    protected String pathOfARecordThatDoesNotExist() {
        return FinancialRecords.GOALS + "/" + UUID.randomUUID();
    }

    @Override
    protected String writeBody() {
        return """
                {"name":"Đổi tên trái phép","type":"OTHER_GOAL","targetAmount":1000000,"targetDate":"2030-12-31"}
                """;
    }
}
