import { usePathname, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';

import { Tabs } from '@/components/data';
import { WORDMARK_FAMILY } from '@/ui/fonts';
import { onNavy, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useAdminSession, useAdminSessionStore } from './admin-session';
import { useWideAdminLayout } from './admin-table';

const SECTIONS = [
  { value: '/admin/members', label: 'Thành viên' },
  { value: '/admin/invitations', label: 'Lời mời' },
  { value: '/admin/audit', label: 'Nhật ký kiểm tra' },
  { value: '/admin/settings', label: 'Cài đặt' },
] as const;

/**
 * Chrome of the admin portal: a navy bar naming the signed-in Admin, the four sections as tabs,
 * and one scrolling content column. It shares no navigation with the member app.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const theme = useAppTheme();
  const pathname = usePathname();
  const router = useRouter();
  const store = useAdminSessionStore();
  const { admin } = useAdminSession();
  const [leaving, setLeaving] = useState(false);
  /** On a phone the bar keeps the wordmark, the area label and Đăng xuất on one line. */
  const wide = useWideAdminLayout();
  const active =
    SECTIONS.find((section) => pathname.startsWith(section.value))?.value ?? SECTIONS[0].value;

  async function signOut() {
    setLeaving(true);

    try {
      await store.signOut();
    } catch {
      /** The token is already dropped; an unreachable server only keeps it until expiry. */
    }
  }

  return (
    <View style={[styles.frame, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.bar, { backgroundColor: theme.colors.brandNavy }]} testID="admin-bar">
        <Text style={[styles.wordmark, { color: theme.colors.onPrimary }]}>Rikkaus</Text>
        <Text
          numberOfLines={1}
          style={{ color: theme.colors.onPrimary, opacity: 0.8 }}
          variant="labelLarge"
        >
          Quản trị
        </Text>
        <View style={styles.spacer} />
        {wide ? (
          <Text
            numberOfLines={1}
            style={[styles.who, { color: theme.colors.onPrimary }]}
            variant="bodyMedium"
          >
            {admin?.displayName ?? admin?.email}
          </Text>
        ) : null}
        <TouchableRipple
          accessibilityRole="button"
          disabled={leaving}
          onPress={() => void signOut()}
          rippleColor={onNavy.pressed}
          style={[styles.signOut, { borderColor: onNavy.divider }]}
          testID="admin-sign-out"
        >
          <Text style={{ color: theme.colors.onPrimary }} variant="labelLarge">
            Đăng xuất
          </Text>
        </TouchableRipple>
      </View>

      <View style={{ backgroundColor: theme.colors.surface }}>
        <ScrollView
          contentContainerStyle={styles.tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          <Tabs
            accessibilityLabel="Mục quản trị"
            items={SECTIONS}
            onChange={(route) => router.push(route as never)}
            testID="admin-tabs"
            value={active}
          />
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} testID="admin-content">
        <View style={styles.column}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
  },
  bar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
  },
  wordmark: {
    fontFamily: WORDMARK_FAMILY,
    fontSize: 18,
    letterSpacing: 18 * 0.22,
    textTransform: 'uppercase',
  },
  spacer: {
    flex: 1,
  },
  who: {
    flexShrink: 1,
  },
  signOut: {
    borderRadius: 2,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  tabs: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
  },
  scroll: {
    padding: spacing.md,
  },
  column: {
    alignSelf: 'center',
    gap: spacing.lg,
    maxWidth: 1120,
    paddingBottom: spacing.lg,
    width: '100%',
  },
});
