import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { OverlayShell } from '@/components/overlay';
import { formatDecimal, type DecimalString } from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  dateText,
  monthText,
  money,
  percent,
  projectionInputs,
  projectionStatus,
  returnText,
  thresholds,
  unavailableText,
} from './projection-catalog';
import { assumptionValue, type GoalProjection } from './projection-schema';

const plain = (value: DecimalString, digits: number) =>
  formatDecimal(value, { maxFractionDigits: digits, fractionStyle: 'trim' });

interface Step {
  title: string;
  formula: string;
  result: string;
}

/**
 * `Cách tính`: the method walked step by step with this goal's own figures. Every number is a
 * field of the response; the dialog only places them in the published formula. A step whose
 * figure the Backend could not derive is left out, and the reason is said instead.
 */
export function methodSteps(projection: GoalProjection): Step[] {
  const inputs = projectionInputs(projection);
  const { calculation, projectedAtTargetDate: parts } = projection;
  const required = projection.requiredMonthlyContribution;
  const n = projection.remainingMonths;
  const zeroRate = calculation !== null && Number(calculation.monthlyRatePercent) === 0;
  const steps: Step[] = [];

  if (projection.timeline === 'ACTIVE') {
    steps.push({
      title: 'Số tháng còn lại',
      formula: `Đếm từ tháng kế tiếp ngày tham chiếu ${dateText(projection.asOfDate)} đến hết tháng của ngày đích ${dateText(inputs.targetDate)}.`,
      result: `${n} tháng, tháng đầu tiên là ${monthText(assumptionValue(projection, 'FIRST_CONTRIBUTION_MONTH'))}.`,
    });
  }

  if (calculation !== null) {
    steps.push({
      title: 'Lãi tháng và hệ số tăng trưởng',
      formula: `r = ${returnText(inputs.annualReturn)} / 12 = ${plain(calculation.monthlyRatePercent, 6)}%/tháng, do lợi suất bạn tự nhập.`,
      result: `g = (1 + r)^${n} = ${plain(calculation.growthFactor, 10)}${zeroRate ? '. Lợi suất bằng 0 nên số tiền không tự lớn lên; mọi phần tăng đến từ đóng góp.' : ''}`,
    });
  }

  if (
    parts !== null &&
    inputs.allocated !== null &&
    inputs.planned !== null &&
    calculation !== null
  ) {
    steps.push(
      {
        title: 'Phần đã phân bổ',
        formula: `${money(inputs.allocated)} × ${plain(calculation.growthFactor, 10)}`,
        result: money(parts.fromAllocated),
      },
      {
        title: 'Phần đóng góp thêm',
        formula: zeroRate
          ? `${money(inputs.planned)} × ${n} (lợi suất bằng 0 nên chỉ cộng dồn)`
          : `${money(inputs.planned)} × (g − 1) / r`,
        result: money(parts.fromContributions),
      },
      {
        title: 'Dự phóng tại ngày đích',
        formula: `${money(parts.fromAllocated)} + ${money(parts.fromContributions)}`,
        result: `${money(parts.total)} so với mục tiêu ${inputs.target === null ? '—' : money(inputs.target)}, ${
          Number(parts.gapToTarget) >= 0 ? 'vượt' : 'thiếu'
        } ${money((parts.gapToTarget.startsWith('-') ? parts.gapToTarget.slice(1) : parts.gapToTarget) as DecimalString)}.`,
      },
    );
  }

  if (required !== null && projection.timeline === 'ACTIVE') {
    steps.push({
      title: 'Mức cần thiết mỗi tháng',
      formula: zeroRate
        ? '(mục tiêu − đã phân bổ) / số tháng còn lại'
        : '(mục tiêu − đã phân bổ × g) × r / (g − 1)',
      result:
        Number(required) === 0
          ? '0 ₫: số đã phân bổ đã đủ để về đích, không cần đóng góp thêm.'
          : `${money(required)} mỗi tháng, làm tròn lên nghìn đồng.`,
    });
  }

  if (
    projection.status !== null &&
    projection.contributionCoveragePercent !== null &&
    required !== null &&
    inputs.planned !== null
  ) {
    const { onTrack, atRisk } = thresholds(projection);

    steps.push({
      title: 'Trạng thái',
      formula:
        Number(required) === 0
          ? 'Không cần đóng góp thêm nên mức đủ được tính là 100%.'
          : `${money(inputs.planned)} / ${money(required)} = ${percent(projection.contributionCoveragePercent)}`,
      result: `${projectionStatus(projection).label}, theo ngưỡng tham chiếu của hệ thống: từ ${onTrack}% là Đúng kế hoạch, từ ${atRisk}% là Có rủi ro.`,
    });
  }

  return steps.map((step, index) => ({ ...step, title: `Bước ${index + 1} · ${step.title}` }));
}

export function ProjectionMethodDialog({
  projection,
  visible,
  onClose,
}: {
  projection: GoalProjection;
  visible: boolean;
  onClose: () => void;
}) {
  const theme = useAppTheme();
  const { height } = useWindowDimensions();
  const steps = methodSteps(projection);
  const inputs = projectionInputs(projection);
  const partial = projection.unavailableReasons.length > 0;

  return (
    <OverlayShell
      accessibilityLabel={`Cách tính dự phóng của ${projection.goalName}`}
      onDismiss={onClose}
      testID="projection-method"
      visible={visible}
    >
      <Text accessibilityRole="header" variant="titleMedium">
        Cách tính · {projection.goalName}
      </Text>
      <ScrollView style={{ maxHeight: Math.max(240, height * 0.6) }}>
        <View style={styles.body}>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Giá trị tương lai, ghép lãi theo tháng, đóng góp vào cuối mỗi tháng. Mọi con số dưới đây
            do hệ thống tính cho chính mục tiêu này.
          </Text>

          {partial ? (
            <Text testID="projection-method-partial" variant="bodyMedium">
              {steps.length === 0
                ? `Mục tiêu này hiện không có dự phóng để diễn giải. Lý do: ${unavailableText(projection)}.`
                : `Một số bước không tính được. Lý do: ${unavailableText(projection)}.`}
            </Text>
          ) : null}

          {steps.map((step) => (
            <View
              key={step.title}
              style={[styles.step, { borderTopColor: theme.colors.outlineVariant }]}
              testID="projection-method-step"
            >
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
                {step.title}
              </Text>
              <Text style={styles.figure} variant="bodyMedium">
                {step.formula}
              </Text>
              <Text style={styles.figure} variant="titleSmall">
                {step.result}
              </Text>
            </View>
          ))}

          <View style={[styles.note, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text variant="bodyMedium">
              Bản ghi được áp dụng: mục tiêu {projection.goalName}, ngày tham chiếu{' '}
              {dateText(projection.asOfDate)},{' '}
              {inputs.annualReturn === null
                ? 'lợi suất kỳ vọng chưa được nhập.'
                : `lợi suất kỳ vọng ${returnText(inputs.annualReturn)} do bạn tự nhập.`}
            </Text>
            <Text variant="bodyMedium">Đây là dự phóng theo giả định, không phải cam kết.</Text>
          </View>
        </View>
      </ScrollView>
      <View style={styles.actions}>
        <ActionButton onPress={onClose} testID="projection-method-close" variant="secondary">
          Đóng
        </ActionButton>
      </View>
    </OverlayShell>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  step: {
    borderTopWidth: 1,
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  note: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  actions: {
    alignItems: 'flex-end',
  },
});
