package com.rikkaus.wealth.support;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.identity.application.IdentityService.AuthenticatedSession;
import java.util.UUID;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.ObjectMapper;

/**
 * Creates real financial records over HTTP, as a given user, for tests that need data owned by someone.
 *
 * <p>Every record goes through the public create route rather than a SQL insert, so the owner a test relies
 * on is the one the server derived from the access token — the very rule the isolation tests check. Each
 * method returns the new record's identifier and fails the test at once if the create was refused, because a
 * refused create would leave a cross-user assertion passing against a record that never existed.
 *
 * <p>A plain class rather than a Spring component: it needs {@link TestRestTemplate}, which only the
 * web-environment integration tests have, and a component would break every lighter test context.
 */
public final class FinancialRecords {

    public static final String ASSETS = "/api/v1/assets";
    public static final String LIABILITIES = "/api/v1/liabilities";
    public static final String CASH_FLOW_ENTRIES = "/api/v1/cash-flow-entries";
    public static final String GOALS = "/api/v1/goals";

    private final TestRestTemplate restTemplate;
    private final AuthenticatedClient authenticatedClient;
    private final ObjectMapper objectMapper;

    public FinancialRecords(
            TestRestTemplate restTemplate, AuthenticatedClient authenticatedClient, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.authenticatedClient = authenticatedClient;
        this.objectMapper = objectMapper;
    }

    public UUID createAsset(AuthenticatedSession owner, String name) {
        return create(
                owner,
                ASSETS,
                """
                {"name":"%s","category":"BANK_ACCOUNT","currentValue":1250000000,"currency":"VND",
                 "valuationDate":"2026-09-12","liquidity":"HIGH","institution":"Ngân hàng An Tín"}
                """
                        .formatted(name));
    }

    public UUID createLiability(AuthenticatedSession owner, String name) {
        return create(
                owner,
                LIABILITIES,
                """
                {"name":"%s","category":"BANK_LOAN","outstandingBalance":2400000000,"currency":"VND",
                 "interestRate":8.5,"recurringPaymentAmount":23500000,"recurringPaymentFrequency":"MONTHLY",
                 "nextPaymentDate":"2027-01-05"}
                """
                        .formatted(name));
    }

    public UUID createCashFlowEntry(AuthenticatedSession owner, String notes) {
        return create(
                owner,
                CASH_FLOW_ENTRIES,
                """
                {"entryType":"INCOME","category":"SALARY","amount":45000000,"currency":"VND",
                 "timing":"RECURRING","recurrence":"MONTHLY","effectiveDate":"2026-01-01","notes":"%s"}
                """
                        .formatted(notes));
    }

    public UUID createGoal(AuthenticatedSession owner, String name) {
        return create(
                owner,
                GOALS,
                """
                {"name":"%s","type":"HOME_PURCHASE","targetAmount":3500000000,"currentAllocatedAmount":1200000000,
                 "targetDate":"2030-12-31","plannedMonthlyContribution":25000000}
                """
                        .formatted(name));
    }

    /** Records a valuation on an asset and returns the valuation's identifier. */
    public UUID recordValuation(AuthenticatedSession owner, UUID assetId) {
        return create(
                owner,
                ASSETS + "/" + assetId + "/valuations",
                """
                {"value":1275000000,"currency":"VND","effectiveDate":"2026-10-12",
                 "note":"Cập nhật số dư sau khi đối chiếu sao kê."}
                """);
    }

    private UUID create(AuthenticatedSession owner, String path, String body) {
        ResponseEntity<String> response =
                restTemplate.exchange(
                        path, HttpMethod.POST, authenticatedClient.bearerEntityFor(owner, body), String.class);
        assertThat(response.getStatusCode().value())
                .as("creating the fixture at %s must succeed: %s", path, response.getBody())
                .isEqualTo(201);
        return UUID.fromString(objectMapper.readTree(response.getBody()).get("id").asString());
    }
}
