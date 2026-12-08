import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  categoryLabel,
  exclusionCopy,
  formatMonth,
  sourceHref,
  sourceKindLabel,
  sourceName,
} from './forecast-catalog';
import { SectionTitle } from './forecast-parts';
import type { CashFlowForecast, SourceDirectory } from './forecast-schema';

/**
 * `Giả định và nguồn` (design #78, screen 06): what the projection rests on, every record it used and
 * every record it could not use with the reason and the next action. No obligation disappears
 * silently.
 */
export function ForecastAssumptions({
  forecast,
  directory,
}: {
  forecast: CashFlowForecast;
  directory: SourceDirectory;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const { opening, assumptions, horizon, minimum } = forecast;
  const rate = assumptions.exchangeRate;
  const openingKinds = assumptions.openingBalanceCategories
    .map((category) => categoryLabel('ASSET', category).toLowerCase())
    .join(' và ');
  const zone = assumptions.timeZone === 'Asia/Ho_Chi_Minh' ? 'giờ Việt Nam' : assumptions.timeZone;

  /** The records that produced at least one amount, in first-appearance order. */
  const used = new Map<
    string,
    { sourceType: 'CASH_FLOW_ENTRY' | 'LIABILITY' | 'ASSET'; category: string; count: number }
  >();
  for (const item of forecast.months.flatMap((month) => month.items)) {
    const known = used.get(item.sourceId);
    if (known === undefined) {
      used.set(item.sourceId, { sourceType: item.sourceType, category: item.category, count: 1 });
    } else {
      known.count += 1;
    }
  }

  const assumptionRows: { title: string; body: string }[] = [
    {
      title: 'Số dư đầu kỳ',
      body:
        opening.sources.length === 0
          ? `Chưa có tài sản nào thuộc loại ${openingKinds}, nên đường số dư bắt đầu từ 0 và chỉ đọc được dòng tiền ròng.`
          : `${formatMoney(opening.amount, 'VND')} là tổng ${openingKinds}, áp dụng đầu ngày ${formatDate(
              opening.appliedOn,
            )}. Đây là điểm xuất phát của đường số dư, không phải một khoản thu. Các loại tài sản khác, kể cả tiền gửi có kỳ hạn, không được tính.`,
    },
    {
      title: 'Chỉ dùng bản ghi đang hiển thị',
      body: `Dự báo đọc ${used.size} bản ghi sinh ra kỳ dự kiến: các bản ghi trong Dòng tiền và các lịch trả nợ trong Công nợ. Không có nguồn nào khác.`,
    },
    {
      title: 'Không ước lượng thêm',
      body: 'Không lạm phát, không tăng lương, không lợi suất giả định và không giao dịch một lần nào ngoài các bản ghi đã nhập.',
    },
    {
      title: 'Tỷ giá',
      body:
        rate === null
          ? 'Chưa khai tỷ giá USD/VND, nên các bản ghi bằng USD chưa được đưa vào và các tháng liên quan là dữ liệu một phần.'
          : `1 USD = ${formatMoney(rate.rate, 'VND')}, hiệu lực ${formatDate(
              rate.effectiveDate,
            )}. Áp dụng cho mọi nguồn ghi bằng USD và không tự cập nhật.`,
    },
    {
      title: 'Chống trùng nghĩa vụ',
      body: 'Công nợ đã có bản ghi định kỳ liên kết thì lịch trả nợ của nó không được cộng thêm, để nghĩa vụ chỉ đếm một lần.',
    },
    {
      title: 'Ngưỡng tham chiếu',
      body: `${formatMoney(minimum.threshold, 'VND')}, bằng một tháng chi phí dự báo trung bình. Đây là ngưỡng tham chiếu của hệ thống, không phải chuẩn mực tài chính phổ quát.`,
    },
    {
      title: 'Khoảng dự báo',
      body: `Ba tháng dương lịch đầy đủ, ${formatMonth(horizon.months[0])} đến ${formatMonth(
        horizon.months[horizon.months.length - 1],
      )} (${formatDate(horizon.from)}–${formatDate(horizon.to)}).${
        assumptions.notProjected === null
          ? ''
          : ` Từ ${formatDate(assumptions.notProjected.from)} đến ${formatDate(
              assumptions.notProjected.to,
            )} chưa thuộc dự báo.`
      } Tính đến ${formatDate(assumptions.asOfDate)}, ${zone}.`,
    },
    {
      title: 'Ngày kỳ',
      body: 'Ngày neo không tồn tại trong một tháng thì kỳ lùi về ngày cuối tháng và được gắn nhãn đã dời.',
    },
  ];

  return (
    <View style={styles.body}>
      <View
        style={[
          styles.note,
          { backgroundColor: theme.colors.surfaceVariant, borderLeftColor: theme.colors.brandNavy },
        ]}
      >
        <Text variant="titleMedium">Đây là phép chiếu, không phải cam kết</Text>
        <Text variant="bodyMedium">
          Dự báo lấy nguyên các bản ghi đang hiển thị và lặp chúng theo quy tắc đã nhập. Mọi con số
          do hệ thống tính ở máy chủ trên đúng các bản ghi đó.
        </Text>
      </View>

      <CardShell testID="forecast-assumption-list">
        <Text accessibilityRole="header" variant="titleMedium">
          Giả định đang áp dụng
        </Text>
        {assumptionRows.map((row, index) => (
          <View
            key={row.title}
            style={[styles.assumption, { borderTopColor: theme.colors.outlineVariant }]}
            testID={`forecast-assumption-${index + 1}`}
          >
            <Text style={[styles.index, { color: theme.colors.heritageGold }]} variant="titleSmall">
              {index + 1}
            </Text>
            <View style={styles.flex}>
              <Text variant="titleSmall">{row.title}</Text>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                {row.body}
              </Text>
            </View>
          </View>
        ))}
      </CardShell>

      <View testID="forecast-opening-sources">
        <SectionTitle trailing={formatMoney(opening.amount, 'VND')}>Số dư đầu kỳ gồm</SectionTitle>
        {opening.sources.length === 0 ? (
          <Text
            style={[styles.none, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            Chưa có tài khoản nào được tính.
          </Text>
        ) : (
          opening.sources.map((source) => (
            <SourceLine
              detail={[
                categoryLabel('ASSET', source.category),
                `định giá ${formatDate(source.valuationDate)}`,
                ...(source.currency === 'USD' ? [`gốc ${formatMoney(source.amount, 'USD')}`] : []),
              ].join(' · ')}
              key={source.sourceId}
              onOpen={() => router.push(sourceHref('ASSET', source.sourceId) as never)}
              testID={`forecast-opening-${source.sourceId}`}
              title={sourceName(directory, 'ASSET', source.sourceId, source.category)}
              value={formatMoney(source.amountVnd, 'VND')}
            />
          ))
        )}
      </View>

      <View testID="forecast-used-sources">
        <SectionTitle>Nguồn đã đưa vào dự báo</SectionTitle>
        {used.size === 0 ? (
          <Text
            style={[styles.none, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            Chưa có bản ghi nào sinh ra kỳ dự kiến trong ba tháng này.
          </Text>
        ) : (
          [...used.entries()].map(([sourceId, source]) => (
            <SourceLine
              detail={`${sourceKindLabel(source.sourceType)} · ${categoryLabel(
                source.sourceType,
                source.category,
              )}`}
              key={sourceId}
              onOpen={() => router.push(sourceHref(source.sourceType, sourceId) as never)}
              testID={`forecast-used-${sourceId}`}
              title={sourceName(directory, source.sourceType, sourceId, source.category)}
              value={`${source.count} kỳ`}
            />
          ))
        )}
      </View>

      <View testID="forecast-exclusions">
        <SectionTitle>Bản ghi không đưa vào và lý do</SectionTitle>
        <Text style={[styles.none, { color: theme.colors.onSurfaceVariant }]} variant="bodyMedium">
          Không nghĩa vụ nào biến mất im lặng. Mỗi bản ghi bị loại đều hiện ở đây kèm lý do và hành
          động tiếp theo nếu có.
        </Text>
        {forecast.exclusions.length === 0 ? (
          <Text
            style={[styles.none, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            Không có bản ghi nào bị loại.
          </Text>
        ) : (
          forecast.exclusions.map((exclusion) => {
            const copy = exclusionCopy(exclusion.reason, exclusion.sourceType, exclusion.sourceId);
            const name = sourceName(directory, exclusion.sourceType, exclusion.sourceId, '');
            return (
              <CardShell
                key={`${exclusion.sourceId}-${exclusion.reason}`}
                testID={`forecast-exclusion-${exclusion.sourceId}-${exclusion.reason}`}
              >
                <Text variant="titleSmall">
                  {name === '' ? sourceKindLabel(exclusion.sourceType) : name}
                </Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
                  {sourceKindLabel(exclusion.sourceType)}
                  {exclusion.affectedMonths.length > 0
                    ? ` · Ảnh hưởng tháng ${exclusion.affectedMonths.map(formatMonth).join(', ')}`
                    : ''}
                </Text>
                <Text variant="bodyMedium">{copy.reason}</Text>
                {exclusion.linkedEntryIds.length > 0 ? (
                  <View style={styles.linked}>
                    {exclusion.linkedEntryIds.map((entryId) => (
                      <ActionButton
                        icon="link-variant"
                        key={entryId}
                        onPress={() => router.push(sourceHref('CASH_FLOW_ENTRY', entryId) as never)}
                        testID={`forecast-exclusion-linked-${exclusion.sourceId}-${entryId}`}
                        variant="text"
                      >
                        {`Bản ghi liên kết: ${sourceName(directory, 'CASH_FLOW_ENTRY', entryId, '') || 'mở bản ghi'}`}
                      </ActionButton>
                    ))}
                  </View>
                ) : null}
                {copy.action === null ? null : (
                  <View style={styles.linked}>
                    <ActionButton
                      onPress={() => router.push(copy.action!.href as never)}
                      testID={`forecast-exclusion-action-${exclusion.sourceId}-${exclusion.reason}`}
                      variant="secondary"
                    >
                      {copy.action.label}
                    </ActionButton>
                  </View>
                )}
              </CardShell>
            );
          })
        )}
      </View>
    </View>
  );
}

function SourceLine({
  title,
  detail,
  value,
  onOpen,
  testID,
}: {
  title: string;
  detail: string;
  value: string;
  onOpen: () => void;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View
      style={[styles.sourceLine, { borderBottomColor: theme.colors.outlineVariant }]}
      testID={testID}
    >
      <View style={styles.flex}>
        <Text variant="titleSmall">{title}</Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
          {detail}
        </Text>
      </View>
      <Text style={styles.figure} variant="bodyLarge">
        {value}
      </Text>
      <ActionButton
        accessibilityLabel={`Mở ${title}`}
        onPress={onOpen}
        testID={`${testID}-open`}
        variant="text"
      >
        Mở
      </ActionButton>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  note: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    gap: spacing.xs,
    padding: spacing.md,
  },
  assumption: {
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  index: {
    minWidth: 20,
  },
  flex: {
    flex: 1,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  none: {
    paddingVertical: spacing.sm,
  },
  sourceLine: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  linked: {
    alignItems: 'flex-start',
  },
});
