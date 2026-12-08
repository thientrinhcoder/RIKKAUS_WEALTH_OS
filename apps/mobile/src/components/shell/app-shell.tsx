import { useCallback, useRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useNavigationMode } from '@/ui/navigation-mode';
import { useResponsiveLayout } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { BottomNav } from './bottom-nav';
import { CreateAction, type CreateRecordType } from './create-action';
import { NavRail } from './nav-rail';
import { ShellScrollContext } from './shell-scroll';
import { Sidebar } from './sidebar';
import { TopAppBar } from './top-app-bar';
import { DESTINATIONS, type Destination } from './destinations';

interface AppShellProps {
  activeRoute: string;
  children: ReactNode;
  onNavigate?: (destination: Destination) => void;
  /** Initials shown in the top app bar avatar. */
  initials?: string;
  /** The avatar opens Hồ sơ & cài đặt; the caller owns the navigation. */
  onPressAvatar?: () => void;
  /**
   * The top app bar title for a route that is not a primary destination, such as the settings
   * screens behind the avatar. Destinations are titled from `DESTINATIONS`.
   */
  routeTitle?: string;
  onCreate?: (recordType: CreateRecordType) => void;
  /**
   * Changes when the screen changes (the pathname). The content scroll view is keyed by it, so a
   * new screen opens at its top instead of at the previous screen's scroll offset.
   */
  scrollKey?: string;
}

function titleForRoute(activeRoute: string): string {
  return DESTINATIONS.find((destination) => destination.route === activeRoute)?.label ?? '';
}

/**
 * The application shell: a layout boundary, not a screen. It selects the navigation chrome for
 * the current width, bounds the content area on desktop, and hosts the global create action.
 * It holds no domain logic; destinations render whatever the router puts in `children`.
 */
export function AppShell({
  activeRoute,
  children,
  onNavigate = () => {},
  initials = '',
  onPressAvatar = () => {},
  routeTitle,
  onCreate = () => {},
  scrollKey,
}: AppShellProps) {
  const theme = useAppTheme();
  const mode = useNavigationMode();
  const { horizontalPadding } = useResponsiveLayout();
  const scrollRef = useRef<ScrollView>(null);
  const scrollToTop = useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const sideChrome =
    mode === 'rail' ? (
      <NavRail activeRoute={activeRoute} onNavigate={onNavigate} />
    ) : mode === 'sidebar' ? (
      <Sidebar activeRoute={activeRoute} onNavigate={onNavigate} />
    ) : null;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]} testID="shell-root">
      <View style={styles.body}>
        {sideChrome}

        <View style={styles.main}>
          <TopAppBar
            initials={initials}
            onPressAvatar={onPressAvatar}
            title={routeTitle ?? titleForRoute(activeRoute)}
          />

          {/**
           * The content scrolls inside the shell, not the document. A screen taller than the
           * viewport would otherwise scroll the whole page, carrying the bottom navigation out of
           * view and leaving overlays, which portal to the app root, at the top of the document.
           */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            key={scrollKey}
            keyboardShouldPersistTaps="handled"
            ref={scrollRef}
            style={styles.scroll}
            testID="shell-scroll"
          >
            <View
              style={[
                styles.content,
                { paddingHorizontal: horizontalPadding, paddingBottom: CREATE_CLEARANCE },
                /**
                 * Section 5.3 bounds the shell's content area at desktop widths only. Below that
                 * the column is already the width of the screen, so a maxWidth would do nothing
                 * but complicate the layout.
                 */
                mode === 'sidebar' && { maxWidth: sizing.shellContentMaxWidth },
              ]}
              testID="shell-content"
            >
              <ShellScrollContext.Provider value={scrollToTop}>
                {children}
              </ShellScrollContext.Provider>
            </View>
          </ScrollView>

          {/**
           * Pinned inside the shell (section 6.2): bottom-right above the bottom navigation on
           * phones, bottom-left of the content area on tablet and desktop. The content reserves
           * CREATE_CLEARANCE at its foot so the action never covers the last row.
           */}
          <View
            style={[
              styles.createSlot,
              mode === 'bottom'
                ? { bottom: spacing.md, right: horizontalPadding }
                : { bottom: spacing.lg, left: horizontalPadding },
            ]}
          >
            <CreateAction onSelectRecordType={onCreate} />
          </View>
        </View>
      </View>

      {mode === 'bottom' ? <BottomNav activeRoute={activeRoute} onNavigate={onNavigate} /> : null}
    </View>
  );
}

/** The create action's 52pt height plus the gap above and below it. */
const CREATE_CLEARANCE = sizing.primaryButtonHeight + spacing.lg + spacing.md;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  main: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    alignSelf: 'center',
    flexGrow: 1,
    paddingVertical: spacing.lg,
    width: '100%',
  },
  createSlot: {
    position: 'absolute',
  },
});
