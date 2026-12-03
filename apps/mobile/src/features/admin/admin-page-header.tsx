import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ScreenHeading } from '@/components/shell/screen-heading';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

/** The heading every admin section opens with; it takes focus on arrival (section 12). */
export function AdminPageHeader({
  title,
  description,
  leading,
}: {
  title: string;
  description: string;
  leading?: ReactNode;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.header}>
      {leading}
      <View style={styles.copy}>
        <ScreenHeading>{title}</ScreenHeading>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
