import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CardShell } from '@/components/data';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

const SCOPES = [
  {
    key: 'series',
    label: 'Toàn bộ chuỗi',
    detail:
      'Áp dụng cho mọi kỳ, kể cả các kỳ đã qua. Lịch kỳ và báo cáo các tháng trước được tính lại theo quy tắc mới.',
    enabled: true,
  },
  {
    key: 'from-here',
    label: 'Từ kỳ này trở đi',
    detail:
      'Chưa hỗ trợ trong bản này. Để đổi từ một kỳ trở đi, đặt ngày kết thúc cho chuỗi này rồi tạo một bản ghi định kỳ mới bắt đầu từ kỳ đó.',
    enabled: false,
  },
  {
    key: 'only-this',
    label: 'Chỉ kỳ này',
    detail: 'Chưa hỗ trợ: một kỳ là kết quả hiển thị của bản ghi gốc, không sửa riêng được.',
    enabled: false,
  },
] as const;

/**
 * `Phạm vi áp dụng` of the edit-series design. Saving replaces the whole entry (`PUT`), so the whole
 * series is the only scope. The design's other two scopes are shown disabled with their reason and
 * the route that reaches the same result, rather than hidden (section 8: disabled shows why).
 */
export function RecurrenceEditScope({ testID }: { testID: string }) {
  const theme = useAppTheme();

  return (
    <CardShell testID={testID}>
      <Text accessibilityRole="header" variant="titleSmall">
        Phạm vi áp dụng
      </Text>
      <View
        accessibilityLabel="Phạm vi áp dụng"
        accessibilityRole="radiogroup"
        style={styles.group}
      >
        {SCOPES.map((scope) => {
          const selected = scope.key === 'series';

          return (
            <View
              accessibilityLabel={`${scope.label}. ${scope.detail}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: !scope.enabled }}
              /** Focusable so a keyboard user reaches each scope and the reason it is unavailable. */
              focusable
              key={scope.key}
              style={[
                styles.option,
                {
                  borderColor: selected ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: selected ? theme.colors.primaryContainer : theme.colors.surface,
                },
              ]}
              testID={`${testID}-${scope.key}`}
            >
              <View
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={[
                  styles.radio,
                  { borderColor: scope.enabled ? theme.colors.primary : theme.colors.outline },
                ]}
              >
                {selected ? (
                  <View style={[styles.radioDot, { backgroundColor: theme.colors.primary }]} />
                ) : null}
              </View>
              <View style={styles.text}>
                <Text
                  style={{
                    color: scope.enabled ? theme.colors.onSurface : theme.colors.onSurfaceVariant,
                  }}
                  variant="titleSmall"
                >
                  {scope.label}
                  {scope.enabled ? '' : ' · không khả dụng'}
                </Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {scope.detail}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </CardShell>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.sm,
  },
  option: {
    borderRadius: 2,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: sizing.minTouchTarget.android,
    padding: spacing.sm,
  },
  radio: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    justifyContent: 'center',
    marginTop: 2,
    width: 20,
  },
  radioDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});
