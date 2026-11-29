import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import {
  RATE_MISSING_CONVERSION_DETAIL,
  RATE_MISSING_REASON,
  formatMoney,
  formatRateLine,
  formatRatePerUnit,
  type Conversion,
  type ExchangeRateSnapshot,
} from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { MoneyText, type FigureVariant } from './money-text';
import { UnavailableValue } from './unavailable-value';

export interface ExchangeRateTextProps {
  /** `null` until the user declares a rate. */
  rate: ExchangeRateSnapshot | null;
  /** The rate-needed state's path: "Thiết lập tỷ giá". */
  setupLabel?: string;
  onSetup?: () => void;
  testID?: string;
}

/** The rate and its effective date on one line: `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`. */
export function ExchangeRateText({
  rate,
  setupLabel,
  onSetup,
  testID = 'exchange-rate-text',
}: ExchangeRateTextProps) {
  const theme = useAppTheme();

  if (rate === null) {
    return (
      <View style={styles.stack} testID={testID}>
        <UnavailableValue
          reason={`${RATE_MISSING_REASON}. Giá trị USD chưa được quy đổi sang VND.`}
          testID={`${testID}-missing`}
        />
        {setupLabel !== undefined && onSetup !== undefined ? (
          <ActionButton onPress={onSetup} testID={`${testID}-setup`} variant="secondary">
            {setupLabel}
          </ActionButton>
        ) : null}
      </View>
    );
  }

  return (
    <View accessible style={styles.stack} testID={testID}>
      <Text style={{ color: theme.colors.onSurface }} testID={`${testID}-rate`} variant="bodyLarge">
        {formatRateLine(rate)}
      </Text>
    </View>
  );
}

export interface ConvertedMoneyProps {
  conversion: Conversion;
  variant?: FigureVariant;
  /** The missing-rate path: "Bổ sung tỷ giá". Shown only with `onAddRate`. */
  addRateLabel?: string;
  onAddRate?: () => void;
  testID?: string;
}

/**
 * A value in the reporting currency with its trace: VND first as the answer, then the USD
 * original, the rate and its effective date. A USD value without a rate keeps its original and
 * says why there is no VND figure.
 */
export function ConvertedMoney({
  conversion,
  variant = 'titleLarge',
  addRateLabel = 'Bổ sung tỷ giá',
  onAddRate,
  testID = 'converted-money',
}: ConvertedMoneyProps) {
  const theme = useAppTheme();

  const provenance = (text: string) => (
    <Text
      style={{ color: theme.colors.onSurfaceVariant }}
      testID={`${testID}-provenance`}
      variant="bodyMedium"
    >
      {text}
    </Text>
  );

  if (conversion.status === 'reporting') {
    return (
      <View style={styles.stack} testID={testID}>
        <MoneyText
          amount={conversion.amount}
          currency="VND"
          testID={`${testID}-reporting`}
          variant={variant}
        />
        {provenance('Nhập trực tiếp bằng VND')}
      </View>
    );
  }

  if (conversion.status === 'unavailable') {
    /**
     * Without a rate the original amount is the answer: it leads at full size, and the reason and
     * the path to add a rate follow underneath.
     */
    return (
      <View style={styles.stack} testID={testID}>
        <MoneyText
          amount={conversion.original.amount}
          currency={conversion.original.currency}
          testID={`${testID}-original`}
          variant={variant}
        />
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID={`${testID}-reporting-reason`}
          variant="bodyMedium"
        >
          {conversion.reason === RATE_MISSING_REASON
            ? RATE_MISSING_CONVERSION_DETAIL
            : `${conversion.reason}. Giá trị gốc vẫn được giữ.`}
        </Text>
        {onAddRate !== undefined ? (
          <ActionButton onPress={onAddRate} testID={`${testID}-add-rate`} variant="secondary">
            {addRateLabel}
          </ActionButton>
        ) : null}
      </View>
    );
  }

  const trace = `${formatMoney(conversion.original.amount, conversion.original.currency)} × ${formatRatePerUnit(
    conversion.rate,
  )} = ${formatMoney(conversion.amount, 'VND')}`;

  return (
    <View style={styles.stack} testID={testID}>
      <MoneyText
        amount={conversion.amount}
        currency="VND"
        testID={`${testID}-reporting`}
        variant={variant}
      />
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-original`}
        variant="bodyMedium"
      >
        {`Giá trị gốc: ${formatMoney(conversion.original.amount, conversion.original.currency)}`}
      </Text>
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-rate`}
        variant="bodyMedium"
      >
        {formatRateLine(conversion.rate)}
      </Text>
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-trace`}
        variant="bodyMedium"
      >
        {trace}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
});
