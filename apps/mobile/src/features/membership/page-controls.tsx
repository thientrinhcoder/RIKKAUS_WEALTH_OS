import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

interface PageControlsProps {
  /** Zero-based, as the API counts. */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  testID?: string;
}

/** Previous / next for the paged lists (admin lists, support history). Hidden for one page. */
export function PageControls({ page, totalPages, onChange, testID = 'pager' }: PageControlsProps) {
  const theme = useAppTheme();

  if (totalPages <= 1) return null;

  return (
    <View style={styles.row} testID={testID}>
      <ActionButton
        disabled={page <= 0}
        icon="chevron-left"
        onPress={() => onChange(page - 1)}
        testID={`${testID}-previous`}
        variant="text"
      >
        Trang trước
      </ActionButton>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {`Trang ${page + 1}/${totalPages}`}
      </Text>
      <ActionButton
        disabled={page >= totalPages - 1}
        onPress={() => onChange(page + 1)}
        testID={`${testID}-next`}
        variant="text"
      >
        Trang sau
      </ActionButton>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
});
