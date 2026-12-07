import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell, RecordRow } from '@/components/data';
import {
  ErrorState,
  LoadingState,
  StateView,
  StatusIndicator,
  type StatusTone,
} from '@/components/feedback';
import { radius, spacing, statusTints } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  INDICATOR_NAMES,
  PARTIAL_IMPACT,
  figureParts,
  formatFigure,
  indicatorReading,
  indicatorStatus,
  bandGap,
  missingInput,
  railBands,
  sourceHref,
  sourceLine,
  type RailBand,
} from './financial-health-catalog';
import type { FinancialHealth, HealthIndicator, HealthSource } from './financial-health-schema';

export function HealthLoading({ testID }: { testID: string }) {
  return (
    <LoadingState
      accessibilityLabel="Đang tải sức khỏe tài chính"
      lines={8}
      reservedHeight={480}
      statusLabel="Đang tải sức khỏe tài chính"
      testID={testID}
    />
  );
}

/** The indicators could not be read and nothing was loaded before. */
export function HealthLoadError({
  error,
  onRetry,
  onSafeReturn,
  safeReturnLabel,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  onSafeReturn: () => void;
  safeReturnLabel: string;
  testID: string;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message="Không thể tải sức khỏe tài chính"
      onRetry={onRetry}
      onSafeReturn={onSafeReturn}
      preserved={[
        failure.message,
        'Bản ghi tài sản, công nợ và dòng tiền đã nhập không bị ảnh hưởng.',
        failure.referenceLabel,
      ]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel={safeReturnLabel}
      testID={testID}
      variant={failure.variant}
    />
  );
}

/** A background refetch failed while loaded indicators are on screen: they stay, labelled. */
export function HealthRefreshFailure({
  error,
  onRetry,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID={`${testID}-retry`} variant="secondary">
          Thử lại
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {[
            failure.message,
            'Chỉ số bên dưới là kết quả đã tải trước đó và có thể chưa phản ánh dữ liệu mới nhất.',
            failure.referenceLabel,
          ]
            .filter(Boolean)
            .join(' ')}
        </Text>
      }
      icon="alert-circle-outline"
      live="assertive"
      message="Không thể cập nhật sức khỏe tài chính"
      testID={testID}
      tone="error"
    />
  );
}

const TINT: Record<StatusTone, (typeof statusTints)[keyof typeof statusTints]> = {
  success: statusTints.success,
  warning: statusTints.warning,
  error: statusTints.error,
  info: statusTints.info,
  stale: statusTints.warning,
};

/**
 * The threshold axis (design #81): three equal-width reference bands with their printed bounds.
 * The band the backend placed the value in is filled and carries the ink marker; an indicator
 * with no band (unavailable, partial, or not determined) fills none, so nothing reads as a
 * judgement the backend did not make. Screen readers get the bands as text.
 */
export function ThresholdRail({
  bands,
  active,
  testID,
}: {
  bands: readonly RailBand[];
  active: RailBand['band'] | null;
  testID: string;
}) {
  const theme = useAppTheme();
  const current = bands.find((band) => band.band === active);
  const summary = `Ngưỡng tham chiếu của hệ thống: ${bands
    .map((band) => `${band.label} ${band.range}`)
    .join(
      '; ',
    )}. ${current === undefined ? 'Chưa xếp vào dải nào.' : `Dải đang áp dụng: ${current.label}.`}`;

  return (
    <View accessibilityLabel={summary} accessible style={styles.rail} testID={testID}>
      <View style={styles.railTrack}>
        {bands.map((band) => {
          const on = band.band === active;
          const tint = TINT[band.tone];

          return (
            <View key={band.band} style={styles.railCell}>
              <View style={styles.markerSlot}>
                {on ? (
                  <View
                    style={[styles.marker, { backgroundColor: theme.colors.onSurface }]}
                    testID={`${testID}-marker`}
                  />
                ) : null}
              </View>
              <View
                style={[
                  styles.segment,
                  active === null
                    ? [styles.segmentNone, { borderColor: theme.colors.outline }]
                    : on
                      ? { backgroundColor: tint.text }
                      : { backgroundColor: tint.fill },
                ]}
                testID={on ? `${testID}-active` : undefined}
              />
              <Text
                style={[
                  styles.railLabel,
                  { color: on ? tint.text : theme.colors.onSurfaceVariant },
                  on && styles.strong,
                ]}
                variant="labelSmall"
              >
                {band.label}
              </Text>
              <Text
                style={[styles.railLabel, { color: theme.colors.onSurfaceVariant }]}
                variant="labelSmall"
              >
                {band.range}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** A tinted note box: `Một phần` or `Thiếu đầu vào`, with what is missing and why it matters. */
export function NoteBox({
  title,
  lines,
  tone,
  testID,
}: {
  title: string;
  lines: readonly string[];
  tone: StatusTone;
  testID: string;
}) {
  const tint = TINT[tone];

  return (
    <View
      style={[styles.note, { backgroundColor: tint.fill, borderLeftColor: tint.text }]}
      testID={testID}
    >
      <Text style={[styles.strong, { color: tint.text }]} variant="labelLarge">
        {title}
      </Text>
      {lines.map((line) => (
        <Text key={line} variant="bodyMedium">
          {line}
        </Text>
      ))}
    </View>
  );
}

/** The value as a large tabular figure with its unit, or `Không khả dụng`. */
export function IndicatorFigure({
  indicator,
  testID,
}: {
  indicator: HealthIndicator;
  testID: string;
}) {
  const theme = useAppTheme();

  if (indicator.value === null) {
    return (
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-value`}
        variant="headlineSmall"
      >
        Không khả dụng
      </Text>
    );
  }

  const parts = figureParts(indicator.value, indicator.unit);

  return (
    <Text testID={`${testID}-value`}>
      <Text style={styles.figure} variant="displaySmall">
        {parts.value}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="titleMedium">
        {` ${parts.unit}`}
      </Text>
    </Text>
  );
}

/** Partial and unavailable explanations shared by the card and its `Cách tính`. */
export function IndicatorGaps({
  indicator,
  month,
  testID,
  withFix = false,
}: {
  indicator: HealthIndicator;
  month: string;
  testID: string;
  withFix?: boolean;
}) {
  const router = useRouter();
  const band = bandGap(indicator, month);

  if (band !== null) {
    return (
      <View style={styles.gaps}>
        <NoteBox
          lines={[band.text]}
          testID={`${testID}-band-gap`}
          title="Chưa xếp dải"
          tone="info"
        />
        {withFix ? (
          <ActionButton
            onPress={() => router.push(band.fix.href as never)}
            testID={`${testID}-fix`}
            variant="primary"
          >
            {band.fix.label}
          </ActionButton>
        ) : null}
      </View>
    );
  }

  if (indicator.availability === 'COMPLETE') return null;

  const reason =
    indicator.availability === 'UNAVAILABLE'
      ? indicator.unavailableReason
      : indicator.partialReason;

  if (reason === null) return null;

  const missing = missingInput(reason, month);
  const note =
    indicator.availability === 'UNAVAILABLE' ? (
      <NoteBox
        lines={[missing.text, `Đường hoàn thiện: ${missing.fix.label}.`]}
        testID={`${testID}-missing`}
        title="Thiếu đầu vào"
        tone="stale"
      />
    ) : (
      <NoteBox
        lines={[missing.text, PARTIAL_IMPACT]}
        testID={`${testID}-partial`}
        title="Một phần"
        tone="warning"
      />
    );

  return (
    <View style={styles.gaps}>
      {note}
      {withFix ? (
        <ActionButton
          onPress={() => router.push(missing.fix.href as never)}
          testID={`${testID}-fix`}
          variant="primary"
        >
          {missing.fix.label}
        </ActionButton>
      ) : null}
    </View>
  );
}

/**
 * One indicator as a card: name and status, the figure, its reading, the partial or missing note,
 * the threshold axis, and the `Cách tính` path.
 */
export function IndicatorCard({
  indicator,
  data,
  onOpen,
  testID,
}: {
  indicator: HealthIndicator;
  data: FinancialHealth;
  onOpen: () => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const name = INDICATOR_NAMES[indicator.indicatorId];
  const status = indicatorStatus(indicator);
  const reading = indicator.value === null ? null : indicatorReading(indicator, data);
  const figure =
    indicator.value === null ? 'Không khả dụng' : formatFigure(indicator.value, indicator.unit);

  return (
    <CardShell
      accessibilityLabel={`${name}: ${figure}. ${status.label}. Cách tính`}
      onPress={onOpen}
      testID={testID}
    >
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} testID={`${testID}-name`} variant="titleMedium">
          {name}
        </Text>
        <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
      </View>
      <IndicatorFigure indicator={indicator} testID={testID} />
      {reading === null ? null : (
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID={`${testID}-reading`}
          variant="bodyMedium"
        >
          {reading}
        </Text>
      )}
      <IndicatorGaps indicator={indicator} month={data.month} testID={testID} />
      <ThresholdRail
        active={indicator.availability === 'COMPLETE' ? indicator.band : null}
        bands={railBands(indicator.indicatorId, data.thresholds, indicator.referenceVnd)}
        testID={`${testID}-rail`}
      />
      <Text style={{ color: theme.colors.primary }} variant="labelLarge">
        Cách tính
      </Text>
    </CardShell>
  );
}

/** Source records as rows, each opening its own record. */
export function SourceRows({
  rows,
  rate,
  testID,
  empty = 'Không có bản ghi liên quan.',
  withRole = true,
}: {
  rows: readonly HealthSource[];
  /** Off where the rows already sit under their role's heading. */
  withRole?: boolean;
  rate: FinancialHealth['exchangeRate'];
  testID: string;
  empty?: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();

  if (rows.length === 0) {
    return (
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-empty`}
        variant="bodyMedium"
      >
        {empty}
      </Text>
    );
  }

  return (
    <View style={styles.rows}>
      {rows.map((row, index) => {
        const line = sourceLine(row, rate?.usdToVndRate ?? null, withRole);
        const href = sourceHref(row);

        return (
          <RecordRow
            category={line.category}
            date={line.date}
            key={`${row.sourceType}-${row.sourceId}-${row.role}-${row.date ?? ''}-${index}`}
            onPress={() => router.push(href as never)}
            primaryValue={line.value}
            secondaryValue={line.secondary}
            testID={`${testID}-${index}`}
            title={line.title}
          />
        );
      })}
    </View>
  );
}

/** A labelled block inside a card: `Quan sát`, `Ngưỡng tham chiếu`, … */
export function Fact({
  label,
  children,
  testID,
}: {
  label: string;
  children: ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={[styles.fact, { borderBottomColor: theme.colors.outlineVariant }]} testID={testID}>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
        {label}
      </Text>
      {typeof children === 'string' ? (
        <Text style={styles.tabular} variant="bodyLarge">
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

export function Actions({ children }: { children: ReactNode }) {
  return <View style={styles.actions}>{children}</View>;
}

export function Note({ children, testID }: { children: string; testID: string }) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.noteQuiet,
        { backgroundColor: theme.colors.surfaceVariant, borderLeftColor: theme.colors.brandNavy },
      ]}
      testID={testID}
    >
      <Text variant="labelLarge">Lưu ý</Text>
      <Text variant="bodyMedium">{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  cardTitle: {
    flexBasis: 180,
    flexGrow: 1,
    flexShrink: 1,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  strong: {
    fontWeight: '600',
  },
  rail: {
    gap: spacing.xs,
  },
  railTrack: {
    flexDirection: 'row',
    gap: 2,
  },
  railCell: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  markerSlot: {
    alignItems: 'center',
    height: 10,
    justifyContent: 'flex-end',
  },
  marker: {
    borderRadius: 1,
    height: 10,
    width: 4,
  },
  segment: {
    borderRadius: radius.input,
    height: 8,
  },
  segmentNone: {
    borderStyle: 'dashed',
    borderWidth: 1,
  },
  railLabel: {
    fontVariant: ['tabular-nums'],
  },
  note: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    gap: spacing.xs,
    padding: spacing.md,
  },
  noteQuiet: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    gap: spacing.xs,
    padding: spacing.md,
  },
  gaps: {
    gap: spacing.sm,
  },
  rows: {
    gap: spacing.xs,
  },
  fact: {
    borderBottomWidth: 1,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
