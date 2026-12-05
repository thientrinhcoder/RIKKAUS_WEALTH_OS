package com.rikkaus.wealth.shared.security;

import static com.rikkaus.wealth.support.FinancialRecords.ASSETS;
import static com.rikkaus.wealth.support.FinancialRecords.CASH_FLOW_ENTRIES;
import static com.rikkaus.wealth.support.FinancialRecords.GOALS;
import static com.rikkaus.wealth.support.FinancialRecords.LIABILITIES;
import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.identity.application.IdentityService.AuthenticatedSession;
import com.rikkaus.wealth.support.AbstractPostgresIntegrationTest;
import com.rikkaus.wealth.support.AuthenticatedClient;
import com.rikkaus.wealth.support.FinancialRecords;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Two real members, one with a full set of financial records and one without, and every way the second
 * could reach the first's data.
 *
 * <p>The per-resource read and update rules live in {@code OwnershipContract} and its subclasses. This class
 * covers what that contract does not: deletes, deletion-impact previews, sub-resources, list routes, record
 * identifiers smuggled into a request body, and the aggregate reports that read many records at once. Those
 * are the places a forgotten owner filter would leak data without any single-record route noticing.
 *
 * <p>Member A's records carry a unique marker in their names so an aggregate response can be searched for
 * it: a leak shows up as A's marker or one of A's identifiers in B's response, whatever shape the response
 * has.
 */
class CrossUserIsolationIT extends AbstractPostgresIntegrationTest {

    @Autowired private TestRestTemplate restTemplate;

    @Autowired private AuthenticatedClient authenticatedClient;

    @Autowired private ObjectMapper objectMapper;

    private AuthenticatedSession owner;
    private AuthenticatedSession other;
    private String marker;
    private UUID assetId;
    private UUID valuationId;
    private UUID liabilityId;
    private UUID entryId;
    private UUID goalId;

    @BeforeEach
    void ownerHasAFullSetOfRecords() {
        FinancialRecords records = new FinancialRecords(restTemplate, authenticatedClient, objectMapper);
        owner = authenticatedClient.signInNewUser();
        other = authenticatedClient.signInNewUser();
        marker = "BIMAT-" + UUID.randomUUID().toString().substring(0, 8);

        assetId = records.createAsset(owner, "Sổ tiết kiệm " + marker);
        valuationId = records.recordValuation(owner, assetId);
        liabilityId = records.createLiability(owner, "Vay mua nhà " + marker);
        entryId = records.createCashFlowEntry(owner, "Lương tháng " + marker);
        goalId = records.createGoal(owner, "Mua căn hộ " + marker);
    }

    @Test
    void anotherUserCannotDeleteAnyRecordAndTheRecordsSurvive() {
        List<String> paths =
                List.of(
                        ASSETS + "/" + assetId + "?confirm=true",
                        LIABILITIES + "/" + liabilityId + "?confirm=true",
                        CASH_FLOW_ENTRIES + "/" + entryId,
                        GOALS + "/" + goalId);

        for (String path : paths) {
            assertNotFound(call(HttpMethod.DELETE, path, other), "DELETE " + path);
        }

        assertThat(status(call(HttpMethod.GET, ASSETS + "/" + assetId, owner))).isEqualTo(200);
        assertThat(status(call(HttpMethod.GET, LIABILITIES + "/" + liabilityId, owner))).isEqualTo(200);
        assertThat(status(call(HttpMethod.GET, CASH_FLOW_ENTRIES + "/" + entryId, owner))).isEqualTo(200);
        assertThat(status(call(HttpMethod.GET, GOALS + "/" + goalId, owner))).isEqualTo(200);
    }

    @Test
    void anotherUserCannotPreviewWhatDeletingARecordWouldAffect() {
        List<String> paths =
                List.of(
                        ASSETS + "/" + assetId + "/deletion-impact",
                        LIABILITIES + "/" + liabilityId + "/deletion-impact",
                        CASH_FLOW_ENTRIES + "/" + entryId + "/deletion-impact",
                        GOALS + "/" + goalId + "/deletion-impact");

        for (String path : paths) {
            assertNotFound(call(HttpMethod.GET, path, other), "GET " + path);
        }
    }

    @Test
    void anotherUserCannotReachAnAssetsValuationHistory() {
        String valuations = ASSETS + "/" + assetId + "/valuations";

        assertNotFound(call(HttpMethod.GET, valuations, other), "GET valuation list");
        assertNotFound(call(HttpMethod.GET, valuations + "/" + valuationId, other), "GET one valuation");
        assertNotFound(
                call(
                        HttpMethod.POST,
                        valuations,
                        other,
                        """
                        {"value":1000,"currency":"VND","effectiveDate":"2026-10-20"}
                        """),
                "POST a valuation");

        JsonNode history = json(call(HttpMethod.GET, valuations, owner));
        assertThat(history.size()).as("the refused POST must not have added a valuation").isEqualTo(2);
    }

    @Test
    void anotherUsersListsContainNoneOfTheOwnersRecords() {
        for (String list : List.of(ASSETS, LIABILITIES, CASH_FLOW_ENTRIES, GOALS)) {
            ResponseEntity<String> response = call(HttpMethod.GET, list, other);

            assertThat(status(response)).as("GET %s", list).isEqualTo(200);
            assertThat(json(response).size()).as("GET %s for a member with no records", list).isZero();
        }
        for (String list : List.of(ASSETS, LIABILITIES, CASH_FLOW_ENTRIES, GOALS)) {
            assertThat(json(call(HttpMethod.GET, list, owner)).size())
                    .as("GET %s for the owner", list)
                    .isEqualTo(1);
        }
    }

    @Test
    void aSearchForTheOwnersRecordNameFindsNothingForAnotherUser() {
        ResponseEntity<String> response = call(HttpMethod.GET, ASSETS + "?q=" + marker, other);

        assertThat(status(response)).isEqualTo(200);
        assertThat(json(response).size()).isZero();
    }

    @Test
    void anotherUserCannotPledgeTheOwnersAssetAsCollateral() {
        ResponseEntity<String> response =
                call(
                        HttpMethod.POST,
                        LIABILITIES,
                        other,
                        """
                        {"name":"Vay thế chấp","category":"BANK_LOAN","outstandingBalance":500000000,
                         "currency":"VND","collateralAssetId":"%s"}
                        """
                                .formatted(assetId));

        assertFieldRejected(response, "collateralAssetId");
    }

    @Test
    void anotherUserCannotLinkACashFlowEntryToTheOwnersRecords() {
        String entry =
                """
                {"entryType":"INCOME","category":"RENTAL_INCOME","amount":15000000,"currency":"VND",
                 "timing":"ONE_TIME","effectiveDate":"2026-10-01","%s":"%s"}
                """;

        assertFieldRejected(
                call(HttpMethod.POST, CASH_FLOW_ENTRIES, other, entry.formatted("linkedAssetId", assetId)),
                "linkedAssetId");
        assertFieldRejected(
                call(HttpMethod.POST, CASH_FLOW_ENTRIES, other, entry.formatted("linkedLiabilityId", liabilityId)),
                "linkedLiabilityId");
    }

    @Test
    void anotherUsersWealthSnapshotCountsNoneOfTheOwnersRecords() {
        ResponseEntity<String> response = call(HttpMethod.GET, "/api/v1/wealth-snapshot", other);

        assertThat(status(response)).as(response.getBody()).isEqualTo(200);
        JsonNode snapshot = json(response);
        assertThat(snapshot.get("assets").size()).isZero();
        assertThat(snapshot.get("liabilities").size()).isZero();
        assertThat(snapshot.get("kpis").get("totalAssets").get("recordCount").asInt()).isZero();
        assertThat(snapshot.get("kpis").get("totalLiabilities").get("recordCount").asInt()).isZero();
        assertDoesNotMentionTheOwnersData(response, "wealth snapshot");
    }

    @Test
    void anotherUsersAggregateReportsDoNotMentionTheOwnersRecords() {
        List<String> reports =
                List.of(
                        "/api/v1/wealth-snapshot/insights",
                        "/api/v1/goal-projections",
                        "/api/v1/cash-flow-occurrences?from=2026-01-01&to=2026-12-31",
                        "/api/v1/cash-flow-reports/monthly?month=2026-10",
                        "/api/v1/advisor-report");

        for (String report : reports) {
            ResponseEntity<String> response = call(HttpMethod.GET, report, other);

            assertThat(status(response)).as("GET %s: %s", report, response.getBody()).isEqualTo(200);
            assertDoesNotMentionTheOwnersData(response, report);
        }
        assertThat(json(call(HttpMethod.GET, "/api/v1/goal-projections", other)).size()).isZero();
        assertNotFound(call(HttpMethod.GET, "/api/v1/goal-projections/" + goalId, other), "one goal projection");
    }

    /** A leak shows up as the owner's marker or one of the owner's identifiers anywhere in the body. */
    private void assertDoesNotMentionTheOwnersData(ResponseEntity<String> response, String what) {
        String body = response.getBody() == null ? "" : response.getBody();
        assertThat(body).as("%s must not contain the owner's record names", what).doesNotContain(marker);
        for (UUID id : List.of(assetId, valuationId, liabilityId, entryId, goalId)) {
            assertThat(body).as("%s must not contain the owner's record %s", what, id).doesNotContain(id.toString());
        }
    }

    private void assertNotFound(ResponseEntity<String> response, String what) {
        assertThat(status(response)).as("%s by another user: %s", what, response.getBody()).isEqualTo(404);
        assertThat(json(response).get("type").asString()).isEqualTo("urn:rikkaus:problem:not-found");
    }

    /**
     * The request addresses the caller's own collection, which is fine; one identifier in its body is not
     * theirs. The contract answers that with validation-failed naming the field, worded the same whether the
     * record belongs to someone else or does not exist.
     */
    private void assertFieldRejected(ResponseEntity<String> response, String field) {
        assertThat(status(response)).as(response.getBody()).isEqualTo(400);
        JsonNode problem = json(response);
        assertThat(problem.get("type").asString()).isEqualTo("urn:rikkaus:problem:validation-failed");
        assertThat(response.getBody()).contains(field);
        assertDoesNotMentionTheOwnersData(response, "the rejection of " + field);
    }

    private ResponseEntity<String> call(HttpMethod method, String path, AuthenticatedSession as) {
        return restTemplate.exchange(path, method, authenticatedClient.bearerEntityFor(as), String.class);
    }

    private ResponseEntity<String> call(HttpMethod method, String path, AuthenticatedSession as, String body) {
        return restTemplate.exchange(path, method, authenticatedClient.bearerEntityFor(as, body), String.class);
    }

    private static int status(ResponseEntity<String> response) {
        return response.getStatusCode().value();
    }

    private JsonNode json(ResponseEntity<String> response) {
        return objectMapper.readTree(response.getBody());
    }
}
