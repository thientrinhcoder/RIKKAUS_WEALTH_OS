package com.rikkaus.wealth.assets;

import com.rikkaus.wealth.identity.application.IdentityService.AuthenticatedSession;
import com.rikkaus.wealth.support.FinancialRecords;
import com.rikkaus.wealth.support.OwnershipContract;
import java.util.UUID;

/**
 * Another user cannot read or change an asset, over the real assets route.
 *
 * <p>Every assertion lives in {@link OwnershipContract}; this class only says how to create a record and
 * what a valid write looks like, so a refused write proves ownership rather than a validation failure.
 */
class AssetOwnershipIT extends OwnershipContract {

    @Override
    protected String createRecordOwnedBy(AuthenticatedSession owner) {
        UUID id = new FinancialRecords(restTemplate, authenticatedClient, objectMapper).createAsset(owner, "Tài khoản tiết kiệm của chủ sở hữu");
        return FinancialRecords.ASSETS + "/" + id;
    }

    @Override
    protected String pathOfARecordThatDoesNotExist() {
        return FinancialRecords.ASSETS + "/" + UUID.randomUUID();
    }

    @Override
    protected String writeBody() {
        return """
                {"name":"Đổi tên trái phép","liquidity":"HIGH"}
                """;
    }
}
