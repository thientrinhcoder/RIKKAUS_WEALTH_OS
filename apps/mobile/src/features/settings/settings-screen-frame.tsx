import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

interface SettingsScreenFrameProps {
  title: string;
  description: string;
  /** The in-app way back, for example `Quay lại Hồ sơ và cài đặt`. */
  backLabel: string;
  onBack: () => void;
  children: ReactNode;
  testID?: string;
}

/**
 * The frame every settings screen shares in design #48: a back control, the screen heading that
 * receives focus on arrival, a one-line description, then the screen's content in one scrolling
 * column. The shell's content area does not scroll, so the frame owns the only scroll view.
 */
export function SettingsScreenFrame({
  title,
  description,
  backLabel,
  onBack,
  children,
  testID,
}: SettingsScreenFrameProps) {
  const theme = useAppTheme();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      testID={testID}
    >
      <View style={styles.header}>
        <ActionButton
          accessibilityLabel={backLabel}
          icon="arrow-left"
          onPress={onBack}
          testID={testID === undefined ? undefined : `${testID}-back`}
          variant="text"
        />
        <View style={styles.headerCopy}>
          <ScreenHeading>{title}</ScreenHeading>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {description}
          </Text>
        </View>
      </View>

      {children}
    </ScrollView>
  );
}

export function SettingsSectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" variant="titleLarge">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: spacing.xs,
  },
});
