import { StyleSheet, View } from 'react-native';

import { CardShell } from '@/components/data';
import { currencyUnit, formatDecimal, formatPercent, type DecimalString } from '@/money';
import { formatDate, type IsoDate } from '@/time';
import { spacing } from '@/ui/tokens';

import { visibleDetailFields, type DetailField } from './asset-catalog';
import { DETAIL_DISPLAY_LABELS } from './asset-form-model';
import type { Asset } from './asset-schema';
import { DetailRow, ManualNote, SectionTitle } from './asset-screen-parts';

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
 * "Chi tiết theo loại" on the asset detail (#54). Only the details the user provided appear: an
 * empty one makes no row, and an asset with no details shows no card at all.
 * The values are context only; nothing here recomputes the value, a yield, interest or a gain.
 */
export function AssetTypeDetailsCard({ asset }: { asset: Asset }) {
  const provided = visibleDetailFields(asset.category, (field) => storedDetail(asset, field) !== null)
    .map((field) => ({ field, value: storedDetail(asset, field) }))
    .filter((entry): entry is { field: DetailField; value: string } => entry.value !== null);

  if (provided.length === 0) return null;

  return (
    <CardShell testID="asset-detail-type">
      <SectionTitle>Chi tiết theo loại</SectionTitle>
      <View style={styles.rows}>
        {provided.map(({ field, value }) => (
          <DetailRow key={field} label={DETAIL_DISPLAY_LABELS[field]} testID={`asset-type-${field}`}>
            {displayDetail(asset, field, value)}
          </DetailRow>
        ))}
      </View>
      <ManualNote title="Giá trị hiện tại là trường độc lập">
        Chi tiết công cụ chỉ cung cấp bối cảnh. Ứng dụng không tính lại giá trị, lợi suất, lãi lỗ hoặc
        hiệu suất từ các chi tiết này.
      </ManualNote>
    </CardShell>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: spacing.xs,
  },
});
