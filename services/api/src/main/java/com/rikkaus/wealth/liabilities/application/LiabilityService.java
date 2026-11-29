package com.rikkaus.wealth.liabilities.application;

import com.rikkaus.wealth.liabilities.domain.Liability;
import com.rikkaus.wealth.liabilities.domain.LiabilityCategory;
import com.rikkaus.wealth.liabilities.domain.LiabilityDetails;
import com.rikkaus.wealth.liabilities.domain.LiabilityFilter;
import com.rikkaus.wealth.liabilities.domain.LiabilityRepository;
import com.rikkaus.wealth.liabilities.domain.LiabilityTerms;
import com.rikkaus.wealth.liabilities.domain.PaymentSchedule;
import com.rikkaus.wealth.shared.deletion.DeletionGuard;
import com.rikkaus.wealth.shared.deletion.DeletionImpact;
import com.rikkaus.wealth.shared.deletion.DeletionImpact.RecordType;
import com.rikkaus.wealth.shared.deletion.LinkedRecordEffect;
import com.rikkaus.wealth.shared.deletion.LinkedRecordReference;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import com.rikkaus.wealth.shared.money.Currency;
import com.rikkaus.wealth.shared.security.OwnershipGuard;
import com.rikkaus.wealth.shared.validation.EnteredDates;
import com.rikkaus.wealth.shared.validation.FieldErrors;
import com.rikkaus.wealth.shared.validation.TextInput;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The liability slice's application service: list, create, read, replace, delete.
 *
 * <p>Every method takes the owner as its first argument and every caller gets that value from {@code
 * CurrentUser}, never from the request, so another user's catalog is unaddressable rather than
 * protected by a check somebody has to remember.
 *
 * <p>Nothing here computes from the terms. There is no amortisation, no interest accrual and no
 * expansion of the recurring payment into dated cash flows: the accepted design for issue #60 records
 * what the user states, and the projection that would consume it belongs to issues #74 and #77. Nor
 * does anything here convert a USD balance to VND: a USD liability stores the rate the user entered
 * for it, and the wealth snapshot applies that rate.
 */
@Service
public class LiabilityService {

    private static final String COLLATERAL_FIELD = "collateralAssetId";

    private final LiabilityRepository liabilities;
    private final Clock clock;

    LiabilityService(LiabilityRepository liabilities, Clock clock) {
        this.liabilities = liabilities;
        this.clock = clock;
    }

    /**
     * The owner's catalog, narrowed and ordered by {@code filter}; by default soonest payment first,
     * undated ones last, then by name. The owner is applied before any filter, inside the repository
     * fragment. Unpaginated.
     */
    @Transactional(readOnly = true)
    public List<Liability> listFor(UUID ownerId, LiabilityFilter filter) {
        return liabilities.search(ownerId, filter);
    }

    /** One of the owner's liabilities, or {@code not-found} if it is absent or somebody else's. */
    @Transactional(readOnly = true)
    public Liability read(UUID ownerId, UUID liabilityId) {
        return OwnershipGuard.requireOwned(liabilities.findById(liabilityId), ownerId);
    }

    /** Adds a liability to the owner's catalog. */
    @Transactional
    public Liability create(UUID ownerId, LiabilityCategory category, LiabilityDetails details) {
        LiabilityDetails accepted = validated(ownerId, details);
        return liabilities.save(Liability.create(ownerId, category, accepted, clock.instant()));
    }

    /**
     * Replaces every editable member of one of the owner's liabilities.
     *
     * <p>The collateral is re-checked against the viewer on every replacement, not only on the first
     * link, because the edit is where a user would substitute an identifier they do not own.
     */
    @Transactional
    public Liability replace(UUID ownerId, UUID liabilityId, LiabilityDetails details) {
        Liability liability = OwnershipGuard.requireOwned(liabilities.findById(liabilityId), ownerId);
        liability.replace(validated(ownerId, details), clock.instant());
        Liability saved = liabilities.save(liability);
        flushTreatingAVanishedRowAsNotFound();
        return saved;
    }

    /**
     * What deleting one of the owner's liabilities would do, without doing it. Ownership first, so
     * another user's identifier answers {@code not-found} and never reveals whether it has links.
     */
    @Transactional(readOnly = true)
    public DeletionImpact deletionImpact(UUID ownerId, UUID liabilityId) {
        return impactOf(OwnershipGuard.requireOwned(liabilities.findById(liabilityId), ownerId), ownerId);
    }

    /**
     * Removes one of the owner's liabilities, unless cash-flow entries linked to it would lose their
     * link without the caller having confirmed that.
     *
     * <p>No undo and no retention window. The row is locked before the impact is read, so overlapping
     * deletes are serialised and the later ones answer {@code not-found}. Ownership is resolved before
     * anything is read or removed. The pledged asset, if any, is untouched: the foreign key points
     * from the liability to the asset, not the other way.
     */
    @Transactional
    public void delete(UUID ownerId, UUID liabilityId, boolean confirmed) {
        Liability liability = OwnershipGuard.requireOwned(liabilities.findAndLockById(liabilityId), ownerId);
        DeletionGuard.requireConfirmed(impactOf(liability, ownerId), confirmed);
        liabilities.delete(liability);
        flushTreatingAVanishedRowAsNotFound();
    }

    /** The one foreign key that reaches {@code wealth.liabilities}: a cash-flow entry's link. */
    private DeletionImpact impactOf(Liability liability, UUID ownerId) {
        List<LinkedRecordReference> entries =
                LinkedRecordReference.of(liabilities.cashFlowEntriesLinkedTo(liability.getId(), ownerId));
        List<LinkedRecordEffect> effects =
                entries.isEmpty()
                        ? List.of()
                        : List.of(
                                LinkedRecordEffect.unlinked(
                                        RecordType.CASH_FLOW_ENTRY, "linkedLiabilityId", entries));
        return DeletionImpact.of(RecordType.LIABILITY, liability.getId(), effects, List.of());
    }

    /**
     * Sends the pending write now, and answers {@code not-found} if the row has gone, for the reason
     * {@code AssetService} measured: two overlapping writes to one row otherwise reach the client as a
     * 500 for having double-tapped a confirm button.
     */
    private void flushTreatingAVanishedRowAsNotFound() {
        try {
            liabilities.flush();
        } catch (OptimisticLockingFailureException concurrentlyRemoved) {
            throw new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail());
        }
    }

    /**
     * Cleans the free text, then refuses everything bean validation cannot see: the relationships
     * between fields, and the collateral's owner.
     *
     * <p>Every problem is collected into one {@code errors} array, so a request with a maturity before
     * its start <em>and</em> a collateral it does not own is one response naming both rather than two
     * round trips. The shape is the one the identity, settings and assets slices already produce.
     */
    private LiabilityDetails validated(UUID ownerId, LiabilityDetails details) {
        LiabilityDetails normalized =
                new LiabilityDetails(
                        TextInput.required(details.name(), "name"),
                        details.outstandingBalance(),
                        details.currency(),
                        details.usdToVndRate(),
                        details.rateEffectiveDate(),
                        details.terms(),
                        details.schedule(),
                        details.collateralAssetId(),
                        TextInput.optional(details.notes(), "notes"));

        List<Map<String, String>> errors = new ArrayList<>();
        rejectInconsistentTerms(normalized.terms(), normalized.schedule(), errors);
        rejectHalfASchedule(normalized.schedule(), errors);
        rejectAMissingOrMisplacedRate(normalized, EnteredDates.today(clock), errors);
        rejectCollateralTheViewerDoesNotOwn(ownerId, normalized.collateralAssetId(), errors);
        FieldErrors.rejectIfAny(errors);
        return normalized;
    }

    /**
     * The three date rules: maturity not before start, next payment not before start, next payment not
     * after maturity.
     *
     * <p>The third is skipped when the second-to-last already fired. A maturity that precedes the start
     * is one mistake, and a next payment that falls outside that inverted window would be reported as
     * a second problem the user does not have once the first is fixed.
     */
    private static void rejectInconsistentTerms(
            LiabilityTerms terms, PaymentSchedule schedule, List<Map<String, String>> errors) {
        LocalDate start = terms.startDate();
        LocalDate maturity = terms.maturityDate();
        LocalDate next = schedule.nextPaymentDate();
        boolean maturityInverted = start != null && maturity != null && maturity.isBefore(start);
        if (maturityInverted) {
            errors.add(Map.of("field", "maturityDate", "message", "must not be before the start date"));
        }
        if (next != null && start != null && next.isBefore(start)) {
            errors.add(Map.of("field", "nextPaymentDate", "message", "must not be before the start date"));
        } else if (next != null && maturity != null && !maturityInverted && next.isAfter(maturity)) {
            errors.add(Map.of("field", "nextPaymentDate", "message", "must not be after the maturity date"));
        }
    }

    /** The amount and the frequency come as a pair; a half-stated schedule names the missing half. */
    private static void rejectHalfASchedule(PaymentSchedule schedule, List<Map<String, String>> errors) {
        boolean hasAmount = schedule.recurringPaymentAmount() != null;
        boolean hasFrequency = schedule.recurringPaymentFrequency() != null;
        if (hasAmount && !hasFrequency) {
            errors.add(
                    Map.of(
                            "field",
                            "recurringPaymentFrequency",
                            "message",
                            "must be present when a recurring payment amount is given"));
        }
        if (hasFrequency && !hasAmount) {
            errors.add(
                    Map.of(
                            "field",
                            "recurringPaymentAmount",
                            "message",
                            "must be present when a recurring payment frequency is given"));
        }
    }

    /**
     * The USD/VND rate a liability is converted at, judged by the asset valuation's rate rules plus one:
     * a USD liability must carry it.
     *
     * <p>A VND liability carries neither member, since there is nothing to convert. A USD liability
     * carries both: the snapshot has no other rate to fall back on, and the accepted design marks both
     * fields required. When only one is sent the missing half is named the way the valuation rules name
     * it; when neither is sent both are named. The date is judged like every other user-entered date,
     * against today in {@code Asia/Ho_Chi_Minh}.
     */
    private static void rejectAMissingOrMisplacedRate(
            LiabilityDetails details, LocalDate today, List<Map<String, String>> errors) {
        boolean hasRate = details.usdToVndRate() != null;
        boolean hasRateDate = details.rateEffectiveDate() != null;
        if (details.currency() == Currency.VND) {
            if (hasRate) {
                errors.add(FieldErrors.error("usdToVndRate", "must be absent for a VND liability"));
            }
            if (hasRateDate) {
                errors.add(FieldErrors.error("rateEffectiveDate", "must be absent for a VND liability"));
            }
            return;
        }
        if (!hasRate && !hasRateDate) {
            errors.add(FieldErrors.error("usdToVndRate", "must be present for a USD liability"));
            errors.add(FieldErrors.error("rateEffectiveDate", "must be present for a USD liability"));
            return;
        }
        if (hasRate && !hasRateDate) {
            errors.add(FieldErrors.error("rateEffectiveDate", "must be given together with usdToVndRate"));
        }
        if (hasRateDate && !hasRate) {
            errors.add(FieldErrors.error("usdToVndRate", "must be given together with rateEffectiveDate"));
        }
        if (hasRateDate && details.rateEffectiveDate().isAfter(today)) {
            errors.add(FieldErrors.error("rateEffectiveDate", EnteredDates.NOT_IN_FUTURE));
        }
    }

    /**
     * A collateral identifier must name an asset the viewer owns.
     *
     * <p>One message for both "no such asset" and "somebody else's asset", on purpose. Telling them
     * apart would turn this field into an oracle for which asset identifiers exist — the same
     * disclosure {@code OwnershipGuard} refuses on the path, refused here on the body. It is a {@code
     * validation-failed} naming the field rather than a {@code not-found}, because the resource the
     * request addresses is the liability, which is fine; it is one value in the body that is wrong.
     */
    private void rejectCollateralTheViewerDoesNotOwn(
            UUID ownerId, UUID collateralAssetId, List<Map<String, String>> errors) {
        if (collateralAssetId != null && !liabilities.ownsAsset(collateralAssetId, ownerId)) {
            errors.add(
                    Map.of(
                            "field",
                            COLLATERAL_FIELD,
                            "message",
                            "must identify an asset the signed-in user owns"));
        }
    }
}
