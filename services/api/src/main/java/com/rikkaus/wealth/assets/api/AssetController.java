package com.rikkaus.wealth.assets.api;

import com.rikkaus.wealth.assets.application.AssetService;
import com.rikkaus.wealth.assets.domain.AssetCategory;
import com.rikkaus.wealth.assets.domain.AssetCurrency;
import com.rikkaus.wealth.assets.domain.AssetFilter;
import com.rikkaus.wealth.assets.domain.AssetInstrumentDetails;
import com.rikkaus.wealth.assets.domain.AssetLiquidity;
import com.rikkaus.wealth.assets.domain.AssetMetadata;
import com.rikkaus.wealth.assets.domain.DeclaredValuation;
import com.rikkaus.wealth.shared.api.ApiPaths;
import com.rikkaus.wealth.shared.deletion.DeletionImpact;
import com.rikkaus.wealth.shared.search.QueryParameters;
import com.rikkaus.wealth.shared.search.SearchText;
import com.rikkaus.wealth.shared.security.CurrentUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * The asset catalog: list, add, read, edit the metadata, preview a deletion, remove.
 *
 * <p>The collection is addressed by the access token and the members by their own identifier. The only
 * path variable is the asset's id, never the owner's: an ArchUnit rule fails the compilation gate on a
 * controller method that binds a {@code userId}, {@code ownerId} or {@code accountId} from the request,
 * which is what turns "never trust a client-supplied owner" from a review habit into a guarantee.
 *
 * <p>Another user's asset identifier answers {@code not-found}, and the body carries the same {@code
 * type}, {@code title}, {@code status} and {@code detail} a genuinely missing identifier produces. The
 * two differ only in {@code instance}, which is the request URI and therefore the identifier the
 * caller already sent, and in {@code correlationId}, which is fresh on every response. Nothing in
 * either body distinguishes somebody else's record from one that was never written. A 403 would, and
 * would turn a list of identifiers into an enumeration oracle; {@code OwnershipGuard} is where that is
 * decided, for every route here.
 *
 * <p>{@code GET} on the collection takes optional search, filter and sort parameters, all read as text
 * and checked by {@code AssetFilter} so a rejected value is a {@code validation-failed} naming the
 * parameter. Without any of them the response is the whole catalog in its default order. Pagination
 * is listed as deliberately absent in the API conventions.
 */
@RestController
@RequestMapping(ApiPaths.V1 + "/assets")
class AssetController {

    private static final String PROBLEM_JSON = MediaType.APPLICATION_PROBLEM_JSON_VALUE;
    private static final String PROBLEM_SCHEMA_REF = "#/components/schemas/ProblemDetail";

    private final AssetService assetService;

    AssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    @Operation(
            summary = "List the signed-in user's assets",
            description =
                    "Returns every asset the viewer owns, newest valuation date first and then by name, so "
                            + "the catalog's order is the server's rather than the database's incidental one. "
                            + "An empty catalog is an empty array and a 200, not a 404. Values are reported in "
                            + "each asset's own currency; converting a USD holding to VND is the client's, "
                            + "using the rate from GET /api/v1/settings/exchange-rate. The optional q, "
                            + "category, currency, liquidity and sort parameters narrow and reorder the "
                            + "catalog; without them the response is the whole catalog in the default order.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(
            responseCode = "200",
            description = "The viewer's catalog, possibly empty",
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            array =
                                    @ArraySchema(schema = @Schema(implementation = AssetResponse.class)),
                            examples = {
                                @ExampleObject(
                                        name = "an empty catalog, or nothing matches the search",
                                        value = "[]"),
                                @ExampleObject(
                                        name = "two assets, one in USD",
                                        value =
                                                """
                                                [
                                                  {
                                                    "id": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
                                                    "name": "Tài khoản USD",
                                                    "category": "BANK_ACCOUNT",
                                                    "currentValue": 20000.00,
                                                    "currency": "USD",
                                                    "valuationDate": "2026-09-12",
                                                    "liquidity": "HIGH",
                                                    "purchaseValue": null,
                                                    "purchaseDate": null,
                                                    "quantity": 20000.000000,
                                                    "institution": "Ngân hàng An Tín",
                                                    "notes": "Tiền gửi dự phòng bằng USD.",
                                                    "symbol": null,
                                                    "costPerUnit": null,
                                                    "currentPricePerUnit": null,
                                                    "interestRate": null,
                                                    "termMonths": null,
                                                    "maturityDate": null,
                                                    "createdAt": "2026-09-12T02:42:11.503Z",
                                                    "updatedAt": "2026-09-12T02:42:11.503Z"
                                                  },
                                                  {
                                                    "id": "a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64",
                                                    "name": "Căn hộ Thảo Điền",
                                                    "category": "REAL_ESTATE",
                                                    "currentValue": 6100000000.00,
                                                    "currency": "VND",
                                                    "valuationDate": "2026-08-02",
                                                    "liquidity": "LOW",
                                                    "purchaseValue": 4800000000.00,
                                                    "purchaseDate": "2021-11-05",
                                                    "quantity": null,
                                                    "institution": "Sổ hồng cá nhân",
                                                    "notes": null,
                                                    "symbol": null,
                                                    "costPerUnit": null,
                                                    "currentPricePerUnit": null,
                                                    "interestRate": null,
                                                    "termMonths": null,
                                                    "maturityDate": null,
                                                    "createdAt": "2026-08-02T01:15:03.221Z",
                                                    "updatedAt": "2026-08-02T01:15:03.221Z"
                                                  }
                                                ]
                                                """)
                            }))
    @ApiResponse(
            responseCode = "400",
            description =
                    "A search longer than 120 characters or containing U+0000, an unknown category, "
                            + "currency or liquidity, or an unknown sort key. Every rejected parameter is "
                            + "named in errors, and the value sent is never repeated.",
            content =
                    @Content(
                            mediaType = PROBLEM_JSON,
                            schema = @Schema(ref = PROBLEM_SCHEMA_REF),
                            examples =
                                    @ExampleObject(
                                            name = "an unknown category and sort key",
                                            value =
                                                    """
                                                    {
                                                      "type": "urn:rikkaus:problem:validation-failed",
                                                      "title": "Request validation failed",
                                                      "status": 400,
                                                      "detail": "Request validation failed.",
                                                      "instance": "/api/v1/assets",
                                                      "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
                                                      "errors": [
                                                        {
                                                          "field": "category",
                                                          "message": "must be one of CASH, BANK_ACCOUNT, TERM_DEPOSIT, LISTED_SECURITIES, BOND, INVESTMENT_FUND, REAL_ESTATE, PRIVATE_BUSINESS_EQUITY, VEHICLE_OR_VALUABLE_ASSET, COLLECTIBLE, OTHER_ASSET"
                                                        },
                                                        {
                                                          "field": "sort",
                                                          "message": "must be one of -valuationDate, valuationDate, name, -name"
                                                        }
                                                      ]
                                                    }
                                                    """)))
    @ApiResponse(
            responseCode = "401",
            description = "No access token, or it has expired or been revoked",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "405",
            description = "Wrong HTTP method",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "406",
            description = "The requested media type cannot be produced",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping
    List<AssetResponse> list(
            @Parameter(
                            description =
                                    "Searches the name, symbol, institution and notes."
                                            + SearchText.MATCHING_RULES,
                            schema = @Schema(type = "string", maxLength = SearchText.MAX_LENGTH),
                            example = "thao dien")
                    @RequestParam(name = "q", required = false)
                    String q,
            @Parameter(
                            description =
                                    "Keeps the assets in these categories."
                                            + QueryParameters.MULTI_VALUE_RULES,
                            array =
                                    @ArraySchema(schema = @Schema(implementation = AssetCategory.class)),
                            example = "BANK_ACCOUNT")
                    @RequestParam(name = "category", required = false)
                    List<String> category,
            @Parameter(
                            description =
                                    "Keeps the assets valued in these currencies." + QueryParameters.MULTI_VALUE_RULES,
                            array =
                                    @ArraySchema(schema = @Schema(implementation = AssetCurrency.class)),
                            example = "VND")
                    @RequestParam(name = "currency", required = false)
                    List<String> currency,
            @Parameter(
                            description =
                                    "Keeps the assets with these liquidity levels." + QueryParameters.MULTI_VALUE_RULES,
                            array =
                                    @ArraySchema(schema = @Schema(implementation = AssetLiquidity.class)),
                            example = "HIGH")
                    @RequestParam(name = "liquidity", required = false)
                    List<String> liquidity,
            @Parameter(
                            description =
                                    "-valuationDate (the default) lists the newest valuation first and then by "
                                            + "name; valuationDate the oldest first; name and -name by name."
                                            + QueryParameters.SORT_RULES,
                            schema =
                                    @Schema(
                                            type = "string",
                                            allowableValues = {
                                                    "-valuationDate",
                                                    "valuationDate",
                                                    "name",
                                                    "-name"
                                            },
                                            defaultValue = "-valuationDate"),
                            example = "name")
                    @RequestParam(name = "sort", required = false)
                    String sort) {
        AssetFilter filter = AssetFilter.of(q, category, currency, liquidity, sort);
        return assetService.listFor(CurrentUser.require(), filter).stream()
                .map(AssetResponse::of)
                .toList();
    }

    @Operation(
            summary = "Add an asset to the catalog",
            description =
                    "Creates an asset owned by the signed-in user, and the first record of its valuation "
                            + "history with the same value, currency, date and optional rate snapshot. All "
                            + "prices are manually entered; there is no market-price integration in MVP 1A. "
                            + "The valuation date must not be in the future and a purchase date must not be "
                            + "later than it, both judged as Vietnamese civil dates. A later value is recorded "
                            + "through POST /api/v1/assets/{assetId}/valuations, never by editing this one. "
                            + "The four instrument fields are optional everywhere they are "
                            + "accepted, and sending none of them is valid for every category. A symbol, a cost "
                            + "per unit or a current price per unit is accepted only for LISTED_SECURITIES, "
                            + "BOND, INVESTMENT_FUND and OTHER_ASSET; an interest rate only for BOND, "
                            + "TERM_DEPOSIT and OTHER_ASSET. currentValue is never derived from a quantity and "
                            + "a unit price, and a request where their product differs from it is stored as "
                            + "sent.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(
            responseCode = "201",
            description = "The asset was created",
            // Declared rather than only described in prose, so a reader of the contract alone knows the
            // header is there. One caveat the contract cannot express: CorsConfiguration exposes only
            // X-Correlation-Id, so a browser client cannot read Location off this response at all. The
            // body carries the same identifier, which is why that is a documented limitation here
            // rather than a reason to widen the CORS policy from inside this slice.
            headers =
                    @Header(
                            name = "Location",
                            description = "The new asset's URI, as /api/v1/assets/{assetId}.",
                            schema = @Schema(type = "string")),
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AssetResponse.class),
                            examples = {
                                @ExampleObject(
                                        name = "a listed holding, with the instrument fields",
                                        description =
                                                "500 shares at 24150 a share. currentValue is 12000000.00, which is "
                                                        + "not 500 x 24150: it is the figure the user entered, and "
                                                        + "the server does not derive or check the product.",
                                        value =
                                                """
                                                {
                                                  "id": "c4e71b08-2a9d-4e63-8b17-91f0d35a7c82",
                                                  "name": "Cổ phiếu VCB",
                                                  "category": "LISTED_SECURITIES",
                                                  "currentValue": 12000000.00,
                                                  "currency": "VND",
                                                  "valuationDate": "2026-11-10",
                                                  "liquidity": "HIGH",
                                                  "purchaseValue": null,
                                                  "purchaseDate": "2025-04-07",
                                                  "quantity": 500.000000,
                                                  "institution": "Chứng khoán An Tín",
                                                  "notes": null,
                                                  "symbol": "VCB",
                                                  "costPerUnit": 21800.000000,
                                                  "currentPricePerUnit": 24150.000000,
                                                  "interestRate": null,
                                                  "termMonths": null,
                                                  "maturityDate": null,
                                                  "createdAt": "2026-11-10T01:44:12.118Z",
                                                  "updatedAt": "2026-11-10T01:44:12.118Z"
                                                }
                                                """),
                                @ExampleObject(
                                        name = "a term deposit, with a rate and nothing else",
                                        description =
                                                "The one instrument field a deposit accepts. A symbol or a unit "
                                                        + "price on this category is refused.",
                                        value =
                                                """
                                                {
                                                  "id": "5b2a9f31-7c84-4d06-9e51-3fa8c1b7d209",
                                                  "name": "Tiền gửi 12 tháng An Tín",
                                                  "category": "TERM_DEPOSIT",
                                                  "currentValue": 300000000.00,
                                                  "currency": "VND",
                                                  "valuationDate": "2026-11-10",
                                                  "liquidity": "LOW",
                                                  "purchaseValue": null,
                                                  "purchaseDate": "2026-11-10",
                                                  "quantity": null,
                                                  "institution": "Ngân hàng An Tín",
                                                  "notes": null,
                                                  "symbol": null,
                                                  "costPerUnit": null,
                                                  "currentPricePerUnit": null,
                                                  "interestRate": 6.2500,
                                                  "termMonths": 12,
                                                  "maturityDate": "2027-11-10",
                                                  "createdAt": "2026-11-10T01:44:12.118Z",
                                                  "updatedAt": "2026-11-10T01:44:12.118Z"
                                                }
                                                """)
                            }))
    @ApiResponse(
            responseCode = "400",
            description =
                    "A required field is missing, a value is negative or too precise, a quantity is not "
                            + "positive, a date is impossible, the rate snapshot is incomplete or given for "
                            + "a VND asset, or an instrument field was sent for a category that does not "
                            + "accept it. An unrecognised category, currency or liquidity is a "
                            + "malformed-request instead, because the body cannot be parsed.",
            content =
                    @Content(
                            mediaType = PROBLEM_JSON,
                            schema = @Schema(ref = PROBLEM_SCHEMA_REF),
                            examples = {
                                @ExampleObject(
                                        name = "liquidity missing",
                                        value =
                                                """
                                                {
                                                  "type": "urn:rikkaus:problem:validation-failed",
                                                  "title": "Request validation failed",
                                                  "status": 400,
                                                  "detail": "Request validation failed.",
                                                  "instance": "/api/v1/assets",
                                                  "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
                                                  "errors": [
                                                    {
                                                      "field": "liquidity",
                                                      "message": "must not be null"
                                                    }
                                                  ]
                                                }
                                                """),
                                @ExampleObject(
                                        name = "instrument fields the category does not accept",
                                        description =
                                                "A cash holding carrying a symbol and a unit price. Every refused "
                                                        + "field is named in one response rather than one per round "
                                                        + "trip.",
                                        value =
                                                """
                                                {
                                                  "type": "urn:rikkaus:problem:validation-failed",
                                                  "title": "Request validation failed",
                                                  "status": 400,
                                                  "detail": "Request validation failed.",
                                                  "instance": "/api/v1/assets",
                                                  "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
                                                  "errors": [
                                                    {
                                                      "field": "symbol",
                                                      "message": "must not be set for this asset category"
                                                    },
                                                    {
                                                      "field": "currentPricePerUnit",
                                                      "message": "must not be set for this asset category"
                                                    }
                                                  ]
                                                }
                                                """),
                                @ExampleObject(
                                        name = "purchase date after the valuation date",
                                        value =
                                                """
                                                {
                                                  "type": "urn:rikkaus:problem:validation-failed",
                                                  "title": "Request validation failed",
                                                  "status": 400,
                                                  "detail": "Request validation failed.",
                                                  "instance": "/api/v1/assets",
                                                  "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
                                                  "errors": [
                                                    {
                                                      "field": "purchaseDate",
                                                      "message": "must not be later than the valuation date"
                                                    }
                                                  ]
                                                }
                                                """)
                            }))
    @ApiResponse(
            responseCode = "401",
            description = "No access token, or it has expired or been revoked",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "405",
            description = "Wrong HTTP method",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "406",
            description = "The requested media type cannot be produced",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "415",
            description = "The request body is not JSON",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PostMapping
    ResponseEntity<AssetResponse> create(@Valid @RequestBody CreateAssetRequest request) {
        AssetResponse created =
                AssetResponse.of(
                        assetService.create(
                                CurrentUser.require(),
                                request.category(),
                                DeclaredValuation.initial(
                                        request.currentValue(),
                                        request.currency(),
                                        request.valuationDate(),
                                        request.usdToVndRate(),
                                        request.rateEffectiveDate()),
                                new AssetMetadata(
                                        request.name(),
                                        request.liquidity(),
                                        request.purchaseValue(),
                                        request.purchaseDate(),
                                        request.quantity(),
                                        request.institution(),
                                        request.notes()),
                                new AssetInstrumentDetails(
                                        request.symbol(),
                                        request.costPerUnit(),
                                        request.currentPricePerUnit(),
                                        request.interestRate(),
                                        request.termMonths(),
                                        request.maturityDate())));
        return ResponseEntity.created(URI.create(ApiPaths.V1 + "/assets/" + created.id())).body(created);
    }

    @Operation(
            summary = "Read one asset",
            description =
                    "Returns the asset when the signed-in user owns it. An identifier belonging to another "
                            + "user answers not-found with the same body a missing identifier produces, so the "
                            + "response cannot be used to discover which identifiers exist.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(
            responseCode = "200",
            description = "The asset",
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AssetResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description = "The identifier in the path is not a UUID",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "401",
            description = "No access token, or it has expired or been revoked",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = "No such asset, or it belongs to another user",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "405",
            description = "Wrong HTTP method",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "406",
            description = "The requested media type cannot be produced",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping("/{assetId}")
    AssetResponse read(@PathVariable UUID assetId) {
        return AssetResponse.of(assetService.read(CurrentUser.require(), assetId));
    }

    @Operation(
            summary = "Replace an asset's editable metadata",
            description =
                    "Replaces the name, liquidity, the optional common fields and the four instrument "
                            + "fields. An omitted optional field "
                            + "is cleared, because this is a replacement rather than a patch, which is how a "
                            + "ticker recorded by mistake is removed. The instrument fields are judged against "
                            + "the asset's stored category, because the category is not editable here. The "
                            + "current "
                            + "value, its currency, the valuation date and the category are not editable "
                            + "here: a new value is recorded through POST /api/v1/assets/{assetId}/valuations "
                            + "and the asset follows it, and the category is chosen once when the asset is "
                            + "created.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(
            responseCode = "200",
            description = "The asset as it now stands",
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = AssetResponse.class)))
    @ApiResponse(
            responseCode = "400",
            description =
                    "The name or liquidity is missing, a value is negative or too precise, a quantity is "
                            + "not positive, the purchase date is in the future or later than the asset's "
                            + "stored valuation date, or an instrument field was sent for an asset whose "
                            + "stored category does not accept it",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "401",
            description = "No access token, or it has expired or been revoked",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description =
                    "No such asset, it belongs to another user, or a concurrent request removed it first",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "405",
            description = "Wrong HTTP method",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "406",
            description = "The requested media type cannot be produced",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "415",
            description = "The request body is not JSON",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @PutMapping("/{assetId}")
    AssetResponse replaceMetadata(
            @PathVariable UUID assetId, @Valid @RequestBody UpdateAssetMetadataRequest request) {
        return AssetResponse.of(
                assetService.replaceMetadata(
                        CurrentUser.require(),
                        assetId,
                        new AssetMetadata(
                                request.name(),
                                request.liquidity(),
                                request.purchaseValue(),
                                request.purchaseDate(),
                                request.quantity(),
                                request.institution(),
                                request.notes()),
                        new AssetInstrumentDetails(
                                request.symbol(),
                                request.costPerUnit(),
                                request.currentPricePerUnit(),
                                request.interestRate(),
                                request.termMonths(),
                                request.maturityDate())));
    }

    @Operation(
            summary = "Preview what deleting an asset would do",
            description =
                    "Reads, without changing anything, what DELETE /api/v1/assets/{assetId} would do now: the "
                            + "valuation records removed with the asset (counted), the liabilities that would "
                            + "lose it as collateral and the cash-flow entries that would lose their link "
                            + "(listed). confirmationRequired is true when anything would be unlinked; the "
                            + "valuation history alone never requires it. The same not-found as GET answers "
                            + "another user's asset.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(
            responseCode = "200",
            description = "What the delete would do",
            content =
                    @Content(
                            mediaType = MediaType.APPLICATION_JSON_VALUE,
                            schema = @Schema(implementation = DeletionImpact.class),
                            examples =
                                    @ExampleObject(
                                            name = "Apartment pledged for a mortgage and rented out",
                                            value =
                                                    "{\"recordType\":\"ASSET\","
                                                            + "\"recordId\":\"3f6b2a10-8c4d-4e5f-9a1b-2c3d4e5f6a7b\","
                                                            + "\"confirmationRequired\":true,"
                                                            + "\"linkedEffects\":["
                                                            + "{\"recordType\":\"ASSET_VALUATION\",\"effect\":\"DELETED\","
                                                            + "\"field\":null,\"count\":3,\"records\":[]},"
                                                            + "{\"recordType\":\"LIABILITY\",\"effect\":\"UNLINKED\","
                                                            + "\"field\":\"collateralAssetId\",\"count\":1,\"records\":["
                                                            + "{\"id\":\"9d1e7c42-5b6a-4f3e-8d2c-1b0a9f8e7d6c\","
                                                            + "\"label\":\"Vay mua nhà Vietcombank\",\"category\":\"BANK_LOAN\"}]},"
                                                            + "{\"recordType\":\"CASH_FLOW_ENTRY\",\"effect\":\"UNLINKED\","
                                                            + "\"field\":\"linkedAssetId\",\"count\":1,\"records\":["
                                                            + "{\"id\":\"c2a4e6f8-1b3d-4f5a-8c7e-9d0b2a4c6e8f\","
                                                            + "\"label\":\"Cho thuê căn hộ Thảo Điền\","
                                                            + "\"category\":\"RENTAL_INCOME\"}]}],"
                                                            + "\"derivedEffects\":[]}")))
    @ApiResponse(
            responseCode = "400",
            description = "The identifier in the path is not a UUID",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "401",
            description = "No access token, or it has expired or been revoked",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description = "No such asset, or it belongs to another user",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "405",
            description = "Wrong HTTP method",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "406",
            description = "The requested media type cannot be produced",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @GetMapping("/{assetId}/deletion-impact")
    DeletionImpact deletionImpact(@PathVariable UUID assetId) {
        return assetService.deletionImpact(CurrentUser.require(), assetId);
    }

    @Operation(
            summary = "Remove an asset",
            description =
                    "Deletes the asset and its valuation history when the signed-in user owns it. When a "
                            + "liability uses the asset as collateral or a cash-flow entry is linked to it, "
                            + "those records are kept with the reference cleared, and the delete is refused "
                            + "with 409 linked-records, carrying the same impact GET .../deletion-impact "
                            + "returns, unless the request says confirm=true. An asset nothing refers to "
                            + "deletes without it. Nothing is recoverable afterwards. A second delete of the "
                            + "same identifier answers not-found, the same answer any unknown identifier gets. "
                            + "Two deletes that overlap, which is what a double-tapped confirm button "
                            + "produces, give one 204 and not-found to the rest rather than a server error.")
    @SecurityRequirement(name = "bearerAuth")
    @ApiResponse(responseCode = "204", description = "The asset no longer exists")
    @ApiResponse(
            responseCode = "400",
            description = "The identifier in the path is not a UUID, or confirm is not a boolean",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "401",
            description = "No access token, or it has expired or been revoked",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "404",
            description =
                    "No such asset, it belongs to another user, or a concurrent request removed it first",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "405",
            description = "Wrong HTTP method",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @ApiResponse(
            responseCode = "409",
            description =
                    "linked-records: other records would be unlinked and confirm=true was not sent. Nothing "
                            + "was deleted; the impact member says what the confirmed delete would do",
            content = @Content(mediaType = PROBLEM_JSON, schema = @Schema(ref = PROBLEM_SCHEMA_REF)))
    @DeleteMapping("/{assetId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(
            @PathVariable UUID assetId,
            @Parameter(
                            description =
                                    "true once the user has seen and accepted the linked-record effects. "
                                            + "Absent or false: an asset with linked records is not deleted.",
                            example = "true")
                    @RequestParam(name = "confirm", defaultValue = "false")
                    boolean confirm) {
        assetService.delete(CurrentUser.require(), assetId, confirm);
    }
}
