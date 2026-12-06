package com.rikkaus.wealth.assets.application;

import com.rikkaus.wealth.assets.domain.Asset;
import com.rikkaus.wealth.assets.domain.AssetCategory;
import com.rikkaus.wealth.assets.domain.AssetFilter;
import com.rikkaus.wealth.assets.domain.AssetInstrumentDetails;
import com.rikkaus.wealth.assets.domain.AssetMetadata;
import com.rikkaus.wealth.assets.domain.AssetRepository;
import com.rikkaus.wealth.assets.domain.AssetValuation;
import com.rikkaus.wealth.assets.domain.AssetValuationRepository;
import com.rikkaus.wealth.assets.domain.DeclaredValuation;
import com.rikkaus.wealth.shared.deletion.DeletionGuard;
import com.rikkaus.wealth.shared.deletion.DeletionImpact;
import com.rikkaus.wealth.shared.deletion.DeletionImpact.RecordType;
import com.rikkaus.wealth.shared.deletion.LinkedRecordEffect;
import com.rikkaus.wealth.shared.deletion.LinkedRecordReference;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import com.rikkaus.wealth.shared.security.OwnershipGuard;
import com.rikkaus.wealth.shared.validation.EnteredDates;
import com.rikkaus.wealth.shared.validation.FieldErrors;
import com.rikkaus.wealth.shared.validation.TextInput;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The asset slice's application service: list, create, read, edit the metadata, delete.
 *
 * <p>Every method takes the owner as its first argument and every caller gets that value from {@code
 * CurrentUser}, never from the request. There is no method that can be asked about a user other than
 * the one named, which is what makes another user's catalog unaddressable rather than protected by a
 * check somebody has to remember.
 *
 * <p>No method converts a USD value into VND. The user-declared rate belongs to the {@code settings}
 * slice, which the slice rule in {@code ArchitectureRulesTest} forbids this one from depending on, and
 * the client already reads the rate from {@code GET /api/v1/settings/exchange-rate}. Doing the
 * arithmetic here would also mean a stored asset carried a conversion made with whichever rate
 * happened to be current when it was written.
 *
 * <p>No method changes an asset's value. Creating one writes the first valuation record, and every
 * later value is appended by {@code AssetValuationService}; this class never touches the snapshot
 * after creation.
 */
@Service
public class AssetService {

    private final AssetRepository assets;
    private final AssetValuationRepository valuations;
    private final Clock clock;

    AssetService(AssetRepository assets, AssetValuationRepository valuations, Clock clock) {
        this.assets = assets;
        this.valuations = valuations;
        this.clock = clock;
    }

    /**
     * The owner's catalog, narrowed and ordered by {@code filter}; by default newest valuation first
     * and then by name.
     *
     * <p>Ordered by the repository rather than by the client, because an unordered result from
     * PostgreSQL is not stable between runs and the catalog is rendered in arrival order. The name
     * breaks the tie so two assets valued on the same day do not swap places between requests, and
     * the id breaks any tie left.
     *
     * <p>The owner is applied before any filter, inside the repository fragment, so a search can only
     * ever narrow the owner's own catalog.
     *
     * <p>Unpaginated, deliberately. The API conventions list pagination as absent, a pilot user's
     * catalog is tens of rows, and inventing a page shape here would commit the frontend to one before
     * anybody agreed it.
     */
    @Transactional(readOnly = true)
    public List<Asset> listFor(UUID ownerId, AssetFilter filter) {
        return assets.search(ownerId, filter);
    }

    /** One of the owner's assets, or {@code not-found} if it is absent or somebody else's. */
    @Transactional(readOnly = true)
    public Asset read(UUID ownerId, UUID assetId) {
        return OwnershipGuard.requireOwned(assets.findById(assetId), ownerId);
    }

    /**
     * Adds an asset to the owner's catalog, together with the first record of its valuation history.
     *
     * <p>Two rows in one transaction: the asset, whose three valuation columns are a snapshot, and the
     * {@link AssetValuation} they are a snapshot of. Writing the record here rather than leaving the
     * history to start at the first later update is what makes the history complete — the design's
     * <em>initial</em> state is "only the first valuation", and a trend that omits the value an asset
     * was created with starts one point short.
     *
     * <p>The dates, the rate snapshot and the category's acceptance of each instrument field are
     * checked together rather than one at a time, so a request with three problems is one response
     * naming every field instead of three round trips.
     *
     * <p>The instrument fields describe the holding, not a valuation, so they are stored on the asset
     * row only. Nothing about them reaches the history record, and no figure in them feeds the
     * snapshot: the current value is still the declared valuation and nothing else.
     */
    @Transactional
    public Asset create(
            UUID ownerId,
            AssetCategory category,
            DeclaredValuation valuation,
            AssetMetadata metadata,
            AssetInstrumentDetails instrumentDetails) {
        AssetMetadata normalized = normalize(metadata);
        AssetInstrumentDetails normalizedDetails = normalize(instrumentDetails);
        List<Map<String, String>> errors =
                new ArrayList<>(dateErrors(valuation.effectiveDate(), normalized.purchaseDate()));
        errors.addAll(InputRules.rateSnapshotErrors(valuation, EnteredDates.today(clock)));
        errors.addAll(categoryApplicabilityErrors(category, normalizedDetails));
        errors.addAll(maturityErrors(normalized.purchaseDate(), normalizedDetails.maturityDate()));
        if (!errors.isEmpty()) {
            throw FieldErrors.validationFailed(errors);
        }
        Instant now = clock.instant();
        Asset asset =
                assets.save(
                        Asset.create(ownerId, category, valuation, normalized, normalizedDetails, now));
        valuations.save(AssetValuation.recordedFor(asset.getId(), valuation, now));
        return asset;
    }

    /**
     * Replaces the editable metadata of one of the owner's assets.
     *
     * <p>The valuation is not a parameter. The accepted design for issue #51 makes the current value
     * read-only in the edit form; a new value is appended to the history by {@code
     * AssetValuationService}, so there is no argument here a caller could use to overwrite it.
     *
     * <p>The row is locked for the whole method, with the same lock an append takes. Hibernate's
     * {@code UPDATE} writes every column of the entity, the three snapshot columns among them, so an
     * edit that read the asset before a concurrent append committed would write the old value, currency
     * and date straight back over the new ones — and the catalog would then disagree with the history
     * until the next append. Found by review, not by the manual run, which never sent an edit and an
     * append at once. Taking the lock makes the edit wait for the append and read what it wrote.
     *
     * <p>The purchase date is checked against the <em>earliest</em> valuation ever recorded, not only
     * the current one. A back-dated record may sit before the current valuation date, and a purchase
     * dated after it would make the history say the asset was valued before it was owned — and would
     * then refuse the correction of that very record. Reported under the message the catalog has always
     * used, because for an asset with no back-dated history the earliest record <em>is</em> the stored
     * valuation date.
     *
     * <p>The instrument fields are checked against the asset's <em>stored</em> category: the category
     * is chosen once in the create flow and no edit carries one, so a request cannot move an asset into
     * a category that would accept the field it is sending. They are a replacement like the optional
     * common fields, so an omitted symbol clears the stored one.
     */
    @Transactional
    public Asset replaceMetadata(
            UUID ownerId,
            UUID assetId,
            AssetMetadata metadata,
            AssetInstrumentDetails instrumentDetails) {
        Asset asset = OwnershipGuard.requireOwned(assets.findAndLockById(assetId), ownerId);
        AssetMetadata normalized = normalize(metadata);
        AssetInstrumentDetails normalizedDetails = normalize(instrumentDetails);
        LocalDate earliestValuation =
                valuations
                        .findFirstByAssetIdOrderByEffectiveDateAsc(asset.getId())
                        .map(AssetValuation::getEffectiveDate)
                        .orElse(asset.getValuationDate());
        List<Map<String, String>> errors =
                new ArrayList<>(dateErrors(earliestValuation, normalized.purchaseDate()));
        errors.addAll(categoryApplicabilityErrors(asset.getCategory(), normalizedDetails));
        errors.addAll(maturityErrors(normalized.purchaseDate(), normalizedDetails.maturityDate()));
        if (!errors.isEmpty()) {
            throw FieldErrors.validationFailed(errors);
        }
        asset.replaceMetadata(normalized, normalizedDetails, clock.instant());
        Asset saved = assets.save(asset);
        flushTreatingAVanishedRowAsNotFound();
        return saved;
    }

    /**
     * What deleting one of the owner's assets would do, without doing it.
     *
     * <p>Ownership first, so another user's identifier answers the same {@code not-found} as a missing
     * one and never reveals whether that asset has links.
     */
    @Transactional(readOnly = true)
    public DeletionImpact deletionImpact(UUID ownerId, UUID assetId) {
        return impactOf(OwnershipGuard.requireOwned(assets.findById(assetId), ownerId), ownerId);
    }

    /**
     * Removes one of the owner's assets, unless that would change another record the user has not
     * confirmed changing.
     *
     * <p>The asset row is locked before the impact is read, so two overlapping deletes are serialised:
     * the second waits, finds the row gone and answers {@code not-found}, and the impact the first one
     * judged is the one it acted on. A refusal deletes nothing and carries that impact.
     *
     * <p>Ownership is resolved before anything is read or removed, so a non-owner's request returns
     * {@code not-found} with the row untouched, never {@code linked-records}.
     */
    @Transactional
    public void delete(UUID ownerId, UUID assetId, boolean confirmed) {
        Asset asset = OwnershipGuard.requireOwned(assets.findAndLockById(assetId), ownerId);
        DeletionGuard.requireConfirmed(impactOf(asset, ownerId), confirmed);
        assets.delete(asset);
        flushTreatingAVanishedRowAsNotFound();
    }

    /**
     * The three foreign keys that reach {@code wealth.assets}: the valuation history goes with the
     * asset, a liability's collateral and a cash-flow entry's link are cleared.
     */
    private DeletionImpact impactOf(Asset asset, UUID ownerId) {
        List<LinkedRecordEffect> effects = new ArrayList<>();
        long valuationCount = assets.countValuations(asset.getId());
        if (valuationCount > 0) {
            effects.add(LinkedRecordEffect.deleted(RecordType.ASSET_VALUATION, valuationCount));
        }
        List<LinkedRecordReference> liabilities =
                LinkedRecordReference.of(assets.liabilitiesSecuredBy(asset.getId(), ownerId));
        if (!liabilities.isEmpty()) {
            effects.add(LinkedRecordEffect.unlinked(RecordType.LIABILITY, "collateralAssetId", liabilities));
        }
        List<LinkedRecordReference> entries =
                LinkedRecordReference.of(assets.cashFlowEntriesLinkedTo(asset.getId(), ownerId));
        if (!entries.isEmpty()) {
            effects.add(LinkedRecordEffect.unlinked(RecordType.CASH_FLOW_ENTRY, "linkedAssetId", entries));
        }
        return DeletionImpact.of(RecordType.ASSET, asset.getId(), effects, List.of());
    }

    /**
     * Sends the pending write now, and answers {@code not-found} if the row has gone.
     *
     * <p>Two requests can both read an asset, both pass the ownership guard, and then both try to
     * write it. The first commits; the second's {@code UPDATE} or {@code DELETE} matches zero rows,
     * Hibernate notices the row count it did not expect, and the failure arrives as an
     * {@link OptimisticLockingFailureException}. That is not an {@code ApiException} and not a Spring
     * MVC exception, so without this it falls through to the handler of last resort and the caller
     * gets a 500 for having double-tapped a confirm button.
     *
     * <p>Measured rather than assumed: four concurrent deletes of one asset, repeated 25 times,
     * returned 500 for 73 of the 100 requests before this existed. The run is recorded in
     * {@code plans/reports/manual-verification-261103-2231-GH-53-asset-catalog-common-crud.md}.
     *
     * <p>{@code not-found} is the honest answer, and it is the same one the sequential case already
     * gives: by the time this request's write ran, the asset was gone. The flush has to happen here,
     * inside the transaction and inside the method, because at commit time the proxy has already
     * returned and nothing in this class could catch it.
     *
     * <p>A row version would turn this into a different answer — a conflict the client could retry —
     * but there is no concurrent-edit feature to retry for: one pilot user on one device, and the
     * races that actually happen are a repeated submission of the same intent. Adding {@code @Version}
     * is a product decision about edit conflicts, not a fix for this.
     */
    private void flushTreatingAVanishedRowAsNotFound() {
        try {
            assets.flush();
        } catch (OptimisticLockingFailureException concurrentlyRemoved) {
            throw new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail());
        }
    }

    /**
     * A date the calendar cannot support.
     *
     * <p>These two rules cannot be bean-validation annotations. The first depends on the injected
     * clock, and the second is a comparison between two fields that for an edit do not even arrive in
     * the same request. They produce the same {@code errors} extension shape the identity and settings
     * slices produce, so a client has one error body to parse. The list is this method's own, so an
     * unrelated instrument or rate problem in the same request cannot suppress the ordering rule.
     */
    private List<Map<String, String>> dateErrors(LocalDate valuationDate, LocalDate purchaseDate) {
        LocalDate today = EnteredDates.today(clock);
        List<Map<String, String>> errors = new ArrayList<>();
        if (valuationDate.isAfter(today)) {
            errors.add(FieldErrors.error("valuationDate", "must not be in the future"));
        }
        if (purchaseDate != null && purchaseDate.isAfter(today)) {
            errors.add(FieldErrors.error("purchaseDate", "must not be in the future"));
        }
        // Only when neither is already rejected for being in the future. A request dated next year in
        // both fields is one mistake, and reporting a third error about their order would describe a
        // problem the user does not have.
        if (errors.isEmpty() && purchaseDate != null && purchaseDate.isAfter(valuationDate)) {
            errors.add(
                    FieldErrors.error("purchaseDate", "must not be later than the valuation date"));
        }
        return errors;
    }

    /**
     * An instrument field sent for a category the accepted design never shows it on.
     *
     * <p>The matrix lives on {@link AssetCategory} and is enforced again by
     * {@code assets_instrument_pricing_suits_the_category} and
     * {@code assets_interest_rate_suits_the_category} in {@code V14__asset_instrument_details.sql}.
     * This is the half that names the field, which is the difference between a user being told
     * <em>symbol must not be set for this asset category</em> and a 500 from a check constraint.
     *
     * <p>Refused rather than quietly dropped. The two are not equally honest: storing nothing and
     * answering 201 would discard a value the client sent without saying so, and a frontend bug would
     * then be invisible until somebody wondered where the ticker went.
     *
     * <p>It runs after the symbol has been cleaned, so a symbol submitted as {@code "   "} is a user
     * who typed nothing into an optional field and not a user sending a field their category refuses.
     * Fields are reported in the order the contract lists them, so two requests that are wrong in the
     * same way produce the same body.
     */
    private static List<Map<String, String>> categoryApplicabilityErrors(
            AssetCategory category, AssetInstrumentDetails instrumentDetails) {
        List<Map<String, String>> errors = new ArrayList<>();
        if (!category.allowsInstrumentPricing()) {
            refuseIfPresent(errors, "symbol", instrumentDetails.symbol());
            refuseIfPresent(errors, "costPerUnit", instrumentDetails.costPerUnit());
            refuseIfPresent(errors, "currentPricePerUnit", instrumentDetails.currentPricePerUnit());
        }
        if (!category.allowsRate()) {
            refuseIfPresent(errors, "interestRate", instrumentDetails.interestRate());
        }
        if (!category.allowsDepositTerm()) {
            refuseIfPresent(errors, "termMonths", instrumentDetails.termMonths());
            refuseIfPresent(errors, "maturityDate", instrumentDetails.maturityDate());
        }
        return errors;
    }

    /**
     * A deposit that would mature before it was made. Both dates arrive in the same request on create
     * and on edit, so the comparison never reads a stored value. Enforced again by {@code
     * assets_maturity_follows_purchase} in {@code V18__asset_deposit_term.sql}.
     */
    private static List<Map<String, String>> maturityErrors(
            LocalDate purchaseDate, LocalDate maturityDate) {
        if (purchaseDate != null && maturityDate != null && maturityDate.isBefore(purchaseDate)) {
            return List.of(
                    FieldErrors.error("maturityDate", "must not be earlier than the purchase date"));
        }
        return List.of();
    }

    private static void refuseIfPresent(List<Map<String, String>> errors, String field, Object value) {
        if (value != null) {
            errors.add(FieldErrors.error(field, "must not be set for this asset category"));
        }
    }

    /**
     * Cleans the three free-text fields.
     *
     * <p>What "clean" means — surrounding blank space in the widest sense removed, an optional field
     * left with nothing stored as {@code null}, a null character refused — is defined once in {@link
     * TextInput}, because every slice with free text has to judge it by the same rule.
     */
    private static AssetMetadata normalize(AssetMetadata metadata) {
        return new AssetMetadata(
                TextInput.required(metadata.name(), "name"),
                metadata.liquidity(),
                metadata.purchaseValue(),
                metadata.purchaseDate(),
                metadata.quantity(),
                TextInput.optional(metadata.institution(), "institution"),
                TextInput.optional(metadata.notes(), "notes"));
    }

    /**
     * Cleans the one free-text instrument field.
     *
     * <p>{@code symbol} goes through {@link TextInput#optional(String, String)} like the institution and
     * the notes, for the same two reasons: a value of only blank space is an optional field the user
     * left alone rather than a ticker made of spaces, and a null character cannot be stored in a
     * PostgreSQL {@code text} column at all and would otherwise reach the client as a 500.
     *
     * <p>The three numeric fields are not touched. Their bounds are annotations on the request and
     * check constraints on the table, and a scale the column cannot hold is refused by {@code @Digits}
     * before it arrives here, never rounded, because rounding a figure the user typed would store
     * something other than what they said.
     */
    private static AssetInstrumentDetails normalize(AssetInstrumentDetails instrumentDetails) {
        return new AssetInstrumentDetails(
                TextInput.optional(instrumentDetails.symbol(), "symbol"),
                instrumentDetails.costPerUnit(),
                instrumentDetails.currentPricePerUnit(),
                instrumentDetails.interestRate(),
                instrumentDetails.termMonths(),
                instrumentDetails.maturityDate());
    }
}
