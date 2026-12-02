import { StatusBar } from 'expo-status-bar';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sansFamilyFor, WORDMARK_FAMILY } from '@/ui/fonts';
import { onNavy, rules, sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

interface TopAppBarProps {
  title: string;
  /** Up to two letters taken from the signed-in user's name, e.g. `RT`. */
  initials: string;
  /** The avatar opens Hồ sơ & cài đặt, where sign-out also lives (section 6.1). */
  onPressAvatar: () => void;
}

/**
 * The navy top app bar of section 5.3.1: the serif wordmark, the route title and the avatar,
 * above a 2pt light-gold rule. Gold appears here only as that decorative rule.
 */
export function TopAppBar({ title, initials, onPressAvatar }: TopAppBarProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.colors.brandNavy,
          borderBottomColor: theme.colors.goldLight,
          paddingTop: insets.top,
        },
      ]}
      testID="shell-top-app-bar"
    >
      {/** The bar paints navy under the status bar, so its icons are light while it is mounted. */}
      <StatusBar style="light" />
      <View style={styles.row}>
        <Text
          accessibilityLabel="Rikkaus"
          numberOfLines={1}
          style={[styles.wordmark, { color: theme.colors.surface }]}
          testID="shell-wordmark"
        >
          Rikkaus
        </Text>

        <View style={[styles.divider, { backgroundColor: onNavy.divider }]} />

        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[styles.title, { color: theme.colors.surface }]}
          testID="shell-route-title"
        >
          {title}
        </Text>

        <Pressable
          accessibilityLabel="Mở hồ sơ và cài đặt"
          accessibilityRole="button"
          onPress={onPressAvatar}
          style={styles.avatarTarget}
          testID="shell-avatar"
        >
          {({ pressed }) => (
            /** A 40pt circle inside a full-size touch target (section 5.3). */
            <View style={[styles.avatar, pressed && { backgroundColor: onNavy.pressed }]}>
              <Text style={[styles.initials, { color: theme.colors.surface }]}>{initials}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const TOUCH_TARGET =
  Platform.OS === 'android' ? sizing.minTouchTarget.android : sizing.minTouchTarget.ios;

const styles = StyleSheet.create({
  bar: {
    borderBottomWidth: rules.topAppBar,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: sizing.topAppBarHeight - rules.topAppBar,
    paddingHorizontal: spacing.md,
  },
  wordmark: {
    fontFamily: WORDMARK_FAMILY,
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 16 * 0.22,
    lineHeight: 20,
    textTransform: 'uppercase',
  },
  divider: {
    height: 20,
    width: StyleSheet.hairlineWidth * 2,
  },
  title: {
    flex: 1,
    fontFamily: sansFamilyFor('500'),
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  avatarTarget: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TOUCH_TARGET,
    minWidth: TOUCH_TARGET,
  },
  avatar: {
    alignItems: 'center',
    borderColor: onNavy.avatarBorder,
    borderRadius: sizing.avatar / 2,
    borderWidth: 1,
    height: sizing.avatar,
    justifyContent: 'center',
    width: sizing.avatar,
  },
  initials: {
    fontFamily: sansFamilyFor('600'),
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 12 * 0.06,
  },
});
