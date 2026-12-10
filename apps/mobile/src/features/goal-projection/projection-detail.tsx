import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState, StatusIndicator } from '@/components/feedback';
import type { Goal } from '@/features/goals/goal-schema';
import type { DecimalString } from '@/money';
import { useBreakpoint } from '@/ui/responsive';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  ASSUMPTION_LABELS,
  SOURCE_LABELS,
  assumptionText,
  dateText,
  durationText,
  money,
  percent,
  projectionInputs,
  projectionMatchesGoal,
  projectionStatus,
  returnText,
  thresholdSentence,
  unavailableText,
} from './projection-catalog';
import { changeSentence, ProjectionChangeCard, useProjectionChange } from './projection-change';
import { ProjectionMethodDialog } from './projection-method-dialog';
import { useGoalProjectionQuery } from './projection-queries';
import type { GoalProjection } from './projection-schema';

const abs = (value: DecimalString) =>
  (value.startsWith('-') ? value.slice(1) : value) as DecimalString;

/**
 * The projection block of the goal detail ("Dự phóng mục tiêu"): status and its reason, the
 * decomposition column, the five outcomes, `Cách tính`, and the assumption ledger. Every figure
 * is the Backend's; the client only lays them out.
 */
export function ProjectionDetail({ goal }: { goal: Goal }) {
  const query = useGoalProjectionQuery(goal.id);
  const data = query.data;
  /** Right after a save the cached projection still reflects the old inputs until re-read. */
  const recalculating =
    data !== undefined && query.isFetching && !projectionMatchesGoal(data, goal);
  const { change, dismiss } = useProjectionChange(goal, recalculating ? undefined : data);

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang tải dự phóng của mục tiêu"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải dự phóng"
        testID="projection-loading"
      />
    );
  }

  if (data === undefined) {
    const failure = classifyApiError(query.error);

    return (
      <ErrorState
        message="Không tải được dự phóng của mục tiêu"
        onRetry={() => void query.refetch()}
        preserved={[
          failure.message,
          'Thông tin bạn đã nhập của mục tiêu vẫn hiển thị bên dưới và không bị thay đổi.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        testID="projection-error"
        variant={failure.variant}
      />
    );
  }

  const recalculatingText =
    'Đang tính lại dự phóng theo thông tin vừa lưu. Số liệu bên dưới là bản trước khi sửa.';
  const refreshErrorText =
    'Không tải được dự phóng mới nhất. Bản đang hiển thị là bản đã tải trước đó.';
  /**
   * One live region stays mounted for the detail's whole life and only its text changes: screen
   * readers on the web often skip a live region that appears already filled.
   */
  const announcement = recalculating
    ? recalculatingText
    : query.isError
      ? refreshErrorText
      : change === null
        ? ''
        : changeSentence(change);

  return (
    <View style={styles.stack} testID="projection-detail">
      <Text
        accessibilityLiveRegion="polite"
        aria-live="polite"
        style={styles.srOnly}
        testID="projection-announcement"
      >
        {announcement}
      </Text>
      {change === null ? null : <ProjectionChangeCard change={change} onDismiss={dismiss} />}
      {recalculating ? (
        <Text testID="projection-recalculating" variant="bodyMedium">
          {recalculatingText}
        </Text>
      ) : null}
      <View style={recalculating ? styles.dimmed : undefined}>
        <ProjectionBody goalId={goal.id} projection={data} />
      </View>
      {query.isError ? (
        <Text testID="projection-refresh-error" variant="bodyMedium">
          {refreshErrorText}
        </Text>
      ) : null}
    </View>
  );
}

function ProjectionBody({ projection, goalId }: { projection: GoalProjection; goalId: string }) {
  const theme = useAppTheme();
  const router = useRouter();
  const wide = useBreakpoint() === 'desktop';
  const [methodOpen, setMethodOpen] = useState(false);
  const status = projectionStatus(projection);
  const inputs = projectionInputs(projection);
  const parts = projection.projectedAtTargetDate;
  const openEdit = () => router.push(`/goals/${goalId}/edit`);

  return (
    <View style={styles.stack}>
      <CardShell testID="projection-summary">
        <View style={styles.headRow}>
          <Text accessibilityRole="header" style={styles.grow} variant="titleMedium">
            Dự phóng mục tiêu
          </Text>
          <StatusIndicator label={status.label} testID="projection-status" tone={status.tone} />
        </View>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Ngày tham chiếu {dateText(projection.asOfDate)}, giờ Việt Nam · ngày đích{' '}
          {dateText(inputs.targetDate)}
        </Text>

        {parts === null ? (
          <Uncomputable onEdit={openEdit} projection={projection} />
        ) : (
          <View style={[styles.columns, wide ? styles.columnsWide : null]}>
            <View style={wide ? styles.half : undefined}>
              <Decomposition projection={projection} />
            </View>
            <View style={wide ? styles.half : undefined}>
              <Outcomes projection={projection} />
            </View>
          </View>
        )}

        {parts === null ? <Outcomes projection={projection} /> : null}

        <View style={styles.actions}>
          <ActionButton
            icon="calculator-variant-outline"
            onPress={() => setMethodOpen(true)}
            testID="projection-method-open"
            variant="secondary"
          >
            Cách tính
          </ActionButton>
        </View>

        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID="projection-disclaimer"
          variant="bodyMedium"
        >
          {inputs.annualReturn === null
            ? 'Lợi suất kỳ vọng chưa được nhập; hệ thống không tự đặt giá trị này.'
            : `Lợi suất kỳ vọng ${returnText(inputs.annualReturn)} là giá trị do bạn tự nhập.`}{' '}
          Đây là dự phóng theo giả định, không phải cam kết. Kết quả thực tế phụ thuộc vào thị
          trường và vào việc bạn có đóng góp đúng kế hoạch hay không.
        </Text>
      </CardShell>

      <Ledger projection={projection} />

      <ProjectionMethodDialog
        onClose={() => setMethodOpen(false)}
        projection={projection}
        visible={methodOpen}
      />
    </View>
  );
}

/**
 * The decomposition column: allocated part below, contributions above, the target as a dashed
 * line. The legend beside it states every figure in words, so the column is never the only
 * carrier of a value.
 */
function Decomposition({ projection }: { projection: GoalProjection }) {
  const theme = useAppTheme();
  const parts = projection.projectedAtTargetDate!;
  const inputs = projectionInputs(projection);
  const target = inputs.target ?? ('0' as DecimalString);
  const total = Number(parts.total);
  const scale = Math.max(total, Number(target), 1);
  const allocatedShare = (Number(parts.fromAllocated) / scale) * 100;
  const contributionShare = (Number(parts.fromContributions) / scale) * 100;
  const targetLine = (Number(target) / scale) * 100;
  const surplus = Number(parts.gapToTarget) >= 0;
  const date = dateText(inputs.targetDate);
  const gap = money(abs(parts.gapToTarget));

  const summary = `Cột phân rã dự phóng. Phần đã phân bổ ${money(parts.fromAllocated)}, phần đóng góp thêm ${money(
    parts.fromContributions,
  )}, tổng dự phóng ${money(parts.total)}, ${surplus ? 'vượt' : 'thấp hơn'} đường mục tiêu ${money(target)} một khoảng ${gap}.`;

  return (
    <View style={styles.decomposition} testID="projection-decomposition">
      <View accessibilityLabel={summary} accessibilityRole="image" accessible style={styles.column}>
        <View style={[styles.columnTrack, { borderColor: theme.colors.outlineVariant }]}>
          <View
            style={[
              styles.segment,
              {
                backgroundColor: theme.colors.primaryContainer,
                borderTopColor: theme.colors.primary,
                height: `${contributionShare}%`,
              },
            ]}
          />
          <View
            style={[
              styles.segment,
              { backgroundColor: theme.colors.primary, height: `${allocatedShare}%` },
            ]}
          />
          <View
            style={[
              styles.goalLine,
              { borderTopColor: theme.colors.brandNavy, bottom: `${targetLine}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.legend}>
        <LegendItem
          figure={money(parts.fromContributions)}
          label="Phần đóng góp thêm"
          note={
            inputs.planned === null
              ? ''
              : `${money(inputs.planned)} mỗi tháng trong ${projection.remainingMonths} tháng, cộng dồn kèm lợi suất giả định.`
          }
          swatch={
            <View
              style={[
                styles.swatch,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  borderColor: theme.colors.primary,
                },
              ]}
            />
          }
          testID="projection-from-contributions"
        />
        <LegendItem
          figure={money(parts.fromAllocated)}
          label="Phần đã phân bổ"
          note={`${inputs.allocated === null ? '—' : money(inputs.allocated)} hôm nay, lớn lên trong ${durationText(
            projection.remainingMonths,
          )} ở mức ${returnText(inputs.annualReturn)}.`}
          swatch={<View style={[styles.swatch, { backgroundColor: theme.colors.primary }]} />}
          testID="projection-from-allocated"
        />
        <LegendItem
          figure={money(target)}
          label="Số tiền mục tiêu bạn đã đặt"
          note="Vẽ thành đường nét đứt cắt ngang cột."
          swatch={<View style={[styles.dash, { borderTopColor: theme.colors.brandNavy }]} />}
          testID="projection-target"
        />
        <View style={[styles.total, { borderTopColor: theme.colors.outlineVariant }]}>
          <Text variant="labelLarge">Dự phóng tại ngày đích</Text>
          <Text style={styles.figure} testID="projection-total" variant="titleLarge">
            {money(parts.total)}
          </Text>
          <Text testID="projection-gap" variant="bodyMedium">
            {surplus
              ? `Vượt mục tiêu ${gap} tại ngày đích ${date}.`
              : `Còn thiếu ${gap} tại ngày đích ${date}.`}
          </Text>
        </View>
      </View>
    </View>
  );
}

function LegendItem({
  swatch,
  label,
  figure,
  note,
  testID,
}: {
  swatch: ReactNode;
  label: string;
  figure: string;
  note: string;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.legendItem} testID={testID}>
      <View style={styles.swatchBox}>{swatch}</View>
      <View style={styles.grow}>
        <Text variant="labelLarge">{label}</Text>
        <Text style={styles.figure} variant="titleSmall">
          {figure}
        </Text>
        {note === '' ? null : (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
            {note}
          </Text>
        )}
      </View>
    </View>
  );
}

/** The five outcomes of the goal, then the status reason against the reference thresholds. */
function Outcomes({ projection }: { projection: GoalProjection }) {
  const theme = useAppTheme();
  const inputs = projectionInputs(projection);
  const required = projection.requiredMonthlyContribution;
  const coverage = projection.contributionCoveragePercent;
  const missing = unavailableText(projection);

  const facts: [string, string, string][] = [
    ['Phần trăm hoàn thành', percent(projection.completionPercent), 'completion'],
    ['Số còn lại', money(projection.remainingAmount), 'remaining'],
    [
      'Thời gian còn lại',
      projection.remainingMonths > 0
        ? `${durationText(projection.remainingMonths)} (${projection.remainingMonths} tháng)`
        : 'Không còn tháng đóng góp nào',
      'months',
    ],
    [
      'Mức đóng góp cần thiết',
      required === null
        ? `Không khả dụng: ${missing}`
        : Number(required) === 0
          ? '0 ₫ mỗi tháng, không cần đóng góp thêm'
          : `${money(required)} mỗi tháng`,
      'required',
    ],
    [
      'Trạng thái',
      projection.status === null && projection.timeline === 'ACTIVE'
        ? `Không khả dụng: ${missing}`
        : projectionStatus(projection).label,
      'status',
    ],
  ];

  return (
    <View style={styles.outcomes} testID="projection-outcomes">
      <Text variant="labelLarge">Năm kết quả của mục tiêu</Text>
      {facts.map(([label, value, id]) => (
        <View
          key={id}
          style={[styles.fact, { borderTopColor: theme.colors.outlineVariant }]}
          testID={`projection-fact-${id}`}
        >
          <Text
            style={[styles.factLabel, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            {label}
          </Text>
          <Text style={[styles.factValue, styles.figure]} variant="bodyLarge">
            {value}
          </Text>
        </View>
      ))}
      {coverage !== null && required !== null && inputs.planned !== null ? (
        <Text testID="projection-reason" variant="bodyMedium">
          {Number(required) === 0
            ? 'Không cần đóng góp thêm nên kế hoạch được tính là đủ 100%. '
            : `Bạn đang dự kiến ${money(inputs.planned)} mỗi tháng, bằng ${percent(coverage)} của mức cần thiết ${money(required)}. `}
          {thresholdSentence(projection)}
        </Text>
      ) : null}
    </View>
  );
}

/** Head, explanation and next step for a goal whose projection cannot be computed. */
function Uncomputable({ projection, onEdit }: { projection: GoalProjection; onEdit: () => void }) {
  const theme = useAppTheme();
  const inputs = projectionInputs(projection);
  const date = dateText(inputs.targetDate);
  const days = projection.daysPastTargetDate ?? 0;
  const target = inputs.target === null ? '—' : money(inputs.target);
  const allocated = inputs.allocated === null ? '—' : money(inputs.allocated);

  let head: string;
  let body: string;
  let action: string;

  if (projection.timeline === 'EXPIRED' && projection.targetReached) {
    head = 'Mục tiêu đã đạt số tiền đã đặt';
    body = `Số đã phân bổ ${allocated} đã bằng hoặc vượt số tiền mục tiêu ${target}. Ngày đích ${date} đã qua ${days} ngày, nên không còn dự phóng nào để tính và mức đóng góp cần thiết mỗi tháng không được hiển thị.`;
    action = 'Sửa mục tiêu';
  } else if (projection.timeline === 'EXPIRED') {
    head = 'Mục tiêu đã quá hạn';
    body = `Tại ngày đích ${date}, số đã phân bổ là ${allocated} trên mục tiêu ${target}, còn thiếu ${money(
      projection.remainingAmount,
    )}. Ngày đích đã qua ${days} ngày. Không còn tháng đóng góp nào ở phía trước, nên hệ thống không hiển thị mức cần thiết mỗi tháng và không xếp mục tiêu này vào Đúng kế hoạch, Có rủi ro hay Chậm kế hoạch.`;
    action = 'Dời ngày đích';
  } else if (projection.timeline === 'DUE_THIS_MONTH') {
    head = 'Không còn tháng đóng góp nào';
    body = `Ngày đích ${date} nằm trong chính tháng của ngày tham chiếu ${dateText(projection.asOfDate)}. Tháng đóng góp đầu tiên được đếm là tháng kế tiếp, nên số tháng còn lại bằng 0. Mức đóng góp cần thiết mỗi tháng và trạng thái kế hoạch không khả dụng; số đã phân bổ, số còn lại và phần trăm hoàn thành vẫn khả dụng.`;
    action = 'Dời ngày đích';
  } else if (projection.unavailableReasons.includes('EXPECTED_ANNUAL_RETURN_MISSING')) {
    head = 'Chưa đủ đầu vào để kết luận';
    /** A goal already funded needs nothing more each month, which holds without a return. */
    body =
      projection.requiredMonthlyContribution === null
        ? `Thiếu lợi suất kỳ vọng. Hệ thống không coi lợi suất bị thiếu là 0%, nên dự phóng tại ngày đích, mức cần thiết mỗi tháng và trạng thái kế hoạch chưa tính được. Phần trăm hoàn thành, số còn lại và thời gian còn lại vẫn khả dụng.`
        : `Thiếu lợi suất kỳ vọng. Hệ thống không coi lợi suất bị thiếu là 0%, nên dự phóng tại ngày đích và trạng thái kế hoạch chưa tính được. Mức cần thiết mỗi tháng, phần trăm hoàn thành, số còn lại và thời gian còn lại vẫn khả dụng.`;
    action = 'Nhập lợi suất kỳ vọng';
  } else {
    head = 'Chưa đủ đầu vào để kết luận';
    body = `Thiếu đóng góp hàng tháng. Mức cần thiết mỗi tháng vẫn tính được, nhưng dự phóng tại ngày đích và trạng thái kế hoạch chưa có, vì cả hai đều cần biết bạn dự định đóng góp bao nhiêu.`;
    action = 'Nhập mức đóng góp';
  }

  return (
    <View
      style={[styles.naBox, { backgroundColor: theme.colors.surfaceVariant }]}
      testID="projection-uncomputable"
    >
      <Text variant="titleSmall">{head}</Text>
      <Text style={styles.figure} variant="bodyMedium">
        {body}
      </Text>
      <View style={styles.actions}>
        <ActionButton onPress={onEdit} testID="projection-uncomputable-action" variant="primary">
          {action}
        </ActionButton>
      </View>
    </View>
  );
}

/** `Giả định đang dùng`: every assumption in the API's order with who supplied it. */
function Ledger({ projection }: { projection: GoalProjection }) {
  const theme = useAppTheme();

  return (
    <CardShell testID="projection-ledger">
      <Text accessibilityRole="header" variant="titleMedium">
        Giả định đang dùng
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Mỗi dòng là một giả định đã tham gia vào con số dự phóng. Nhãn bên phải cho biết giả định đó
        đến từ đâu. “Chưa xét” nghĩa là hệ thống không mô hình hóa yếu tố đó, nên con số dự phóng là
        giá trị danh nghĩa tại ngày đích, chưa trừ lạm phát, thuế và phí.
      </Text>
      {projection.assumptions.map((row) => (
        <View
          key={row.key}
          style={[styles.ledgerRow, { borderTopColor: theme.colors.outlineVariant }]}
          testID={`projection-assumption-${row.key}`}
        >
          <View style={styles.grow}>
            <Text variant="labelLarge">{ASSUMPTION_LABELS[row.key]}</Text>
            <Text
              style={[styles.figure, { color: theme.colors.onSurfaceVariant }]}
              variant="bodyMedium"
            >
              {assumptionText(row)}
            </Text>
          </View>
          <Text
            style={[styles.source, { borderColor: theme.colors.outlineVariant }]}
            testID={`projection-assumption-${row.key}-source`}
            variant="labelMedium"
          >
            {SOURCE_LABELS[row.source]}
          </Text>
        </View>
      ))}
    </CardShell>
  );
}

const styles = StyleSheet.create({
  srOnly: {
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    width: 1,
  },
  stack: {
    gap: spacing.md,
  },
  dimmed: {
    opacity: 0.55,
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
  },
  headRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  columns: {
    gap: spacing.lg,
  },
  /** At 1024px and wider the decomposition sits left, the five outcomes right. */
  columnsWide: {
    flexDirection: 'row',
  },
  half: {
    flexBasis: 0,
    flexGrow: 1,
    minWidth: 0,
  },
  decomposition: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  column: {
    height: 240,
    width: 64,
  },
  columnTrack: {
    borderBottomWidth: 1,
    flex: 1,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  segment: {
    borderTopWidth: 1,
    width: '100%',
  },
  goalLine: {
    borderStyle: 'dashed',
    borderTopWidth: 2,
    left: -6,
    position: 'absolute',
    right: -6,
  },
  legend: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 0,
  },
  legendItem: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  swatchBox: {
    paddingTop: 4,
    width: 16,
  },
  swatch: {
    borderWidth: 1,
    height: 12,
    width: 12,
  },
  dash: {
    borderStyle: 'dashed',
    borderTopWidth: 2,
    marginTop: 5,
    width: 14,
  },
  total: {
    borderTopWidth: 1,
    gap: 2,
    paddingTop: spacing.sm,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  outcomes: {
    gap: spacing.sm,
  },
  fact: {
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  factLabel: {
    flexBasis: 140,
    flexGrow: 1,
  },
  factValue: {
    flexBasis: 160,
    flexGrow: 1,
    flexShrink: 1,
    textAlign: 'right',
  },
  actions: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  naBox: {
    gap: spacing.sm,
    padding: spacing.md,
  },
  ledgerRow: {
    alignItems: 'flex-start',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  source: {
    borderRadius: 2,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
});
