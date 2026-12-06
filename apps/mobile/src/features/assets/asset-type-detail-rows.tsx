import { currencyUnit, formatDecimal, formatPercent, type DecimalString } from '@/money';
import { formatDate, type IsoDate } from '@/time';

import { visibleDetailFields, type DetailField } from './asset-catalog';
import { DETAIL_DISPLAY_LABELS } from './asset-form-model';
import type { Asset } from './asset-schema';
import { DetailRow } from './asset-screen-parts';

/** The stored value of one detail, or `null` when the user did not provide it. */
function storedDetail(asset: Asset, field: DetailField): string | null {
  return field === 'quantity' ? asset.quantity : asset.instrument[field];
}

/** Up to six decimals, trailing zeros dropped: `22.400,5`, `24.150,123456`. */
const units = (value: DecimalString) =>
  formatDecimal(value, { maxFractionDigits: 6, fractionStyle: 'trim' });

function displayDetail(asset: Asset, field: DetailField, value: string): string {
  switch (field) {
    case 'symbol':
      return value;
    case 'quantity':
      return units(value as DecimalString);
    case 'costPerUnit':
    case 'currentPricePerUnit':
      return `${units(value as DecimalString)} ${currencyUnit(asset.currency)}`;
    case 'interestRate':
      return formatPercent(value as DecimalString, 4);
    case 'termMonths':
      return `${value} tháng`;
    case 'maturityDate':
      return formatDate(value as IsoDate);
  }
}

/**
 * The type-specific details (#54) as rows of the asset detail's "Thông tin chung" card. Only the
 * details the user provided appear; an asset with none adds no row. The values are context only;
 * nothing here recomputes the value, a yield, interest or a gain.
 */
export function AssetTypeDetailRows({ asset }: { asset: Asset }) {
  const provided = visibleDetailFields(asset.category, (field) => storedDetail(asset, field) !== null)
    .map((field) => ({ field, value: storedDetail(asset, field) }))
    .filter((entry): entry is { field: DetailField; value: string } => entry.value !== null);

  return (
    <>
      {provided.map(({ field, value }) => (
        <DetailRow key={field} label={DETAIL_DISPLAY_LABELS[field]} testID={`asset-type-${field}`}>
          {displayDetail(asset, field, value)}
        </DetailRow>
      ))}
    </>
  );
}
