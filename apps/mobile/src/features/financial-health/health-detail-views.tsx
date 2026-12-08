import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell, RecordRow } from '@/components/data';
import { StatusIndicator } from '@/components/feedback';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  INDICATOR_DEFINITIONS,
  INDICATOR_NAMES,
  ROLE_LABELS,
  formatFigure,
  formatMonth,
  formulaLine,
  healthHref,
  indicatorReading,
  indicatorReport,
  indicatorStatus,
  railBands,
  ruleAction,
  ruleFigure,
  ruleFix,
  ruleNote,
  ruleObservation,
  ruleReport,
  ruleStatus,
  ruleThreshold,
  ruleTitle,
} from './financial-health-catalog';
import type {
  FinancialHealth,
  HealthRule,
  HealthSource,
  IndicatorId,
  SourceRole,
} from './financial-health-schema';
import {
  Actions,
  Fact,
  IndicatorFigure,
  IndicatorGaps,
  Note,
  SourceRows,
  ThresholdRail,
} from './health-parts';

/** Source rows grouped by the part of the figure they are, in the order the backend lists them. */
function groupByRole(rows: readonly HealthSource[]): { role: SourceRole; rows: HealthSource[] }[] {
  const groups: { role: SourceRole; rows: HealthSource[] }[] = [];

  for (const row of rows) {
    const group = groups.find((item) => item.role === row.role);

    if (group === undefined) groups.push({ role: row.role, rows: [row] });
    else group.rows.push(row);
  }

  return groups;
}

/** `Cách tính` of one indicator: value, formula, inputs, the reference bands and where they come from. */
export function MetricDetail({
  data,
  indicatorId,
  month,
}: {
  data: FinancialHealth;
  indicatorId: IndicatorId;
  month: string | null;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const indicator = data.indicators.find((item) => item.indicatorId === indicatorId);

  if (indicator === undefined) return null;

  const status = indicatorStatus(indicator);
  const reading = indicator.value === null ? null : indicatorReading(indicator, data);
  const formula = formulaLine(indicator);
  const bands = railBands(indicatorId, data.thresholds, indicator.referenceVnd);
  const active = indicator.availability === 'COMPLETE' ? indicator.band : null;
  const report = indicatorReport(indicatorId, data.month);
  const rules = data.rules.filter((rule) => rule.dependsOn === indicatorId);

  return (
    <View style={styles.body}>
      <CardShell testID="health-metric-head">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {`Kỳ ${formatMonth(data.month)}`}
        </Text>
        <Text accessibilityRole="header" testID="health-metric-name" variant="titleLarge">
          {INDICATOR_NAMES[indicatorId]}
        </Text>
        <IndicatorFigure indicator={indicator} testID="health-metric" />
        <StatusIndicator label={status.label} testID="health-metric-status" tone={status.tone} />
        {reading === null ? null : (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {reading}
          </Text>
        )}
      </CardShell>

      <CardShell testID="health-metric-formula">
        <Text accessibilityRole="header" variant="titleMedium">
          {indicator.value === null ? 'Vì sao không khả dụng' : 'Phép tính'}
        </Text>
        <Text variant="bodyMedium">{INDICATOR_DEFINITIONS[indicatorId]}</Text>
        {formula === null ? null : (
          <Text style={styles.formula} testID="health-metric-formula-line" variant="titleMedium">
            {formula}
          </Text>
        )}
        {indicator.referenceVnd === null ? null : (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {`Mốc so sánh: một tháng chi phí thiết yếu định kỳ ${formatFigure(indicator.referenceVnd, 'VND')}.`}
          </Text>
        )}
        <IndicatorGaps indicator={indicator} month={data.month} testID="health-metric" withFix />
        {indicator.value === null ? (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Hệ thống không thay đầu vào còn thiếu bằng 0 để tránh tạo ra con số trông có vẻ chính
            xác.
          </Text>
        ) : null}
      </CardShell>

      <CardShell testID="health-metric-sources">
        <Text accessibilityRole="header" variant="titleMedium">
          Bản ghi nguồn
        </Text>
        {indicator.sources.length === 0 ? (
          <SourceRows
            empty="Chưa có bản ghi nào cho chỉ số này."
            rate={data.exchangeRate}
            rows={[]}
            testID="health-metric-source"
          />
        ) : (
          groupByRole(indicator.sources).map((group) => (
            <View key={group.role} style={styles.sourceGroup}>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
                {ROLE_LABELS[group.role]}
              </Text>
              <SourceRows
                rate={data.exchangeRate}
                rows={group.rows}
                testID={`health-metric-source-${group.role}`}
                withRole={false}
              />
            </View>
          ))
        )}
        {report === null ? null : (
          <ActionButton
            onPress={() => router.push(report.href as never)}
            testID="health-metric-report"
            variant="secondary"
          >
            {report.label}
          </ActionButton>
        )}
      </CardShell>

      <CardShell testID="health-metric-bands">
        <Text accessibilityRole="header" variant="titleMedium">
          Ngưỡng tham chiếu của hệ thống
        </Text>
        <ThresholdRail active={active} bands={bands} testID="health-metric-rail" />
        {bands.map((band) => (
          <Fact key={band.band} label={band.label} testID={`health-metric-band-${band.band}`}>
            {`${band.range}${band.band === active ? ' · dải đang áp dụng' : ''}`}
          </Fact>
        ))}
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Đây là ngưỡng tham chiếu của hệ thống, không phải tiêu chuẩn tài chính phổ quát.
        </Text>
      </CardShell>

      {rules.length === 0 ? null : (
        <CardShell testID="health-metric-rules">
          <Text accessibilityRole="header" variant="titleMedium">
            Nhận định dùng chỉ số này
          </Text>
          {rules.map((rule) => (
            <RecordRow
              category="Nhận định theo quy tắc"
              key={rule.ruleId}
              onPress={() =>
                router.push(healthHref(month, { kind: 'rule', ruleId: rule.ruleId }) as never)
              }
              primaryValue={ruleFigure(rule)}
              status={ruleStatus(rule)}
              testID={`health-metric-rule-${rule.ruleId}`}
              title={ruleTitle(rule)}
            />
          ))}
        </CardShell>
      )}
    </View>
  );
}

/** What a rule reads when it depends on no indicator. */
const RECORD_SCOPE: Partial<Record<HealthRule['ruleId'], string>> = {
  SPENDING_EXCEEDS_INCOME: 'Tổng thu và tổng chi trong kỳ',
  LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS: 'Tiền và tài khoản ngân hàng, lịch thanh toán công nợ',
  INCOME_CONCENTRATION: 'Tổng thu nhập trong kỳ và cơ cấu nguồn thu',
};

/**
 * `Chi tiết nhận định`: Quan sát → Ngưỡng tham chiếu → Dữ liệu liên quan → Hành động đề xuất → Lưu ý
 * (design guideline 7.5), then the metric it depends on and the report its records come from.
 */
export function RuleDetail({
  data,
  rule,
  month,
}: {
  data: FinancialHealth;
  rule: HealthRule;
  month: string | null;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const status = ruleStatus(rule);
  const fix = ruleFix(rule, data);
  const report = ruleReport(rule, data.month);
  const dependsOn = rule.dependsOn;
  const indicator =
    dependsOn === null ? undefined : data.indicators.find((item) => item.indicatorId === dependsOn);

  return (
    <View style={styles.body}>
      <CardShell testID="health-rule-head">
        <StatusIndicator label={status.label} testID="health-rule-status" tone={status.tone} />
        {rule.observed === null ? null : (
          <Text style={styles.formula} testID="health-rule-figure" variant="titleLarge">
            {ruleFigure(rule)}
          </Text>
        )}
      </CardShell>

      <CardShell testID="health-rule-anatomy">
        <Fact label="Quan sát" testID="health-rule-observation">
          {ruleObservation(rule, data)}
        </Fact>
        <Fact label="Ngưỡng tham chiếu" testID="health-rule-threshold">
          {ruleThreshold(rule, data)}
        </Fact>
        <Fact label="Dữ liệu liên quan" testID="health-rule-records">
          <SourceRows
            empty="Chưa có bản ghi liên quan."
            rate={data.exchangeRate}
            rows={rule.evidence}
            testID="health-rule-record"
          />
        </Fact>
        <Fact label="Hành động đề xuất" testID="health-rule-action">
          <View style={styles.sourceGroup}>
            <Text variant="bodyLarge">{ruleAction(rule)}</Text>
            {fix === null ? null : (
              <ActionButton
                onPress={() => router.push(fix.href as never)}
                testID="health-rule-fix"
                variant="primary"
              >
                {fix.label}
              </ActionButton>
            )}
          </View>
        </Fact>
        <Note testID="health-rule-note">{ruleNote(rule)}</Note>
      </CardShell>

      <CardShell testID="health-rule-depends">
        <Text accessibilityRole="header" variant="titleMedium">
          Chỉ số phụ thuộc
        </Text>
        {indicator === undefined ? (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {RECORD_SCOPE[rule.ruleId] ?? 'Bản ghi trong kỳ'}
          </Text>
        ) : (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {`${INDICATOR_NAMES[indicator.indicatorId]}: ${
              indicator.value === null
                ? 'Không khả dụng'
                : formatFigure(indicator.value, indicator.unit)
            } · ${indicatorStatus(indicator).label}`}
          </Text>
        )}
        <Actions>
          {indicator === undefined ? null : (
            <ActionButton
              onPress={() =>
                router.push(
                  healthHref(month, {
                    kind: 'metric',
                    indicatorId: indicator.indicatorId,
                  }) as never,
                )
              }
              testID="health-rule-metric"
              variant="tonal"
            >
              {`Mở cách tính ${INDICATOR_NAMES[indicator.indicatorId].toLowerCase()}`}
            </ActionButton>
          )}
          {report === null ? null : (
            <ActionButton
              onPress={() => router.push(report.href as never)}
              testID="health-rule-report"
              variant="secondary"
            >
              {report.label}
            </ActionButton>
          )}
        </Actions>
      </CardShell>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  formula: {
    fontVariant: ['tabular-nums'],
  },
  sourceGroup: {
    gap: spacing.xs,
  },
});
