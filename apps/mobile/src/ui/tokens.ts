/**
 * Foundation tokens of the private-banking refresh, adopted by the Product Owner on 2026-11-28
 * and recorded in docs/design-guidelines.md sections 5.1 and 5.3.
 *
 * These are the only place a raw value may appear. Components consume semantic roles.
 * Before changing a colour, re-run __tests__/ui/contrast.test.ts: several pairs sit close
 * to their WCAG threshold, and controlBorder on surfaceSubtle clears 3:1 by 0.03.
 */

export const colors = {
  canvas: '#F6F4EF',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1EEE7',
  ink: '#121A26',
  inkSecondary: '#5A6472',
  border: '#DDD8CD',
  /** Darker than the review HTML's #8C909A, which fails 3:1 on canvas and surfaceSubtle. */
  controlBorder: '#858992',
  brandNavy: '#0A2240',
  primary: '#0F2E57',
  primaryPressed: '#0A2240',
  primaryContainer: '#E8EDF4',
  heritageGold: '#8A6A3F',
  success: '#15803D',
  warning: '#8A5A00',
  error: '#A6192E',
  info: '#1F4E8C',
  focus: '#1F4E8C',
  /** Section-head and table rules. */
  rule: '#121A26',
  /** Decorative rule under the navy top app bar; never text on a light surface. */
  goldLight: '#C9A66B',
  /**
   * The round Thêm button, section 6.2 (Product Owner decision, 2026-12-11). It shares the success
   * green's value but is its own role, so a later change to either does not move the other.
   */
  createAction: '#15803D',
  createActionPressed: '#166534',
} as const;

export type ColorRole = keyof typeof colors;

/**
 * Roles MD3 has no faithful equivalent for. They ship as project-theme extensions so the
 * approved meaning survives a Paper upgrade.
 */
export const PROJECT_EXTENSION_ROLES = [
  'brandNavy',
  'primaryPressed',
  'heritageGold',
  'goldLight',
  'rule',
  'success',
  'warning',
  'info',
  'focus',
] as const satisfies readonly ColorRole[];

export const spacing = {
  base: 4,
  increment: 8,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  screenHorizontal: {
    phone: 16,
    tablet: 24,
    desktop: 32,
  },
  section: { min: 24, max: 32 },
  relatedControls: { min: 8, max: 16 },
  adjacentTouchTargetGap: 8,
} as const;

export const sizing = {
  minTouchTarget: {
    ios: 44,
    web: 44,
    android: 48,
  },
  minControlHeight: 48,
  primaryButtonHeight: 52,
  /** Long forms and explanatory prose, section 5.3. */
  contentMaxWidth: 720,
  /** The shell's bounded content area at 1024px and above, section 5.3. */
  shellContentMaxWidth: 720,
  /** The navy top app bar, section 5.3.1. */
  topAppBarHeight: 64,
  avatar: 40,
  /** The round Thêm button, section 6.2. */
  createActionSize: 56,
} as const;

export const radius = {
  card: 2,
  input: 2,
  sheet: 4,
  dialog: 4,
} as const;

/**
 * Tinted pills of the status indicator, section 5.3.1. Text colours are darker than the tone
 * roles so they keep 4.5:1 on their own tint.
 */
export const statusTints = {
  success: { fill: '#E3F1E8', border: '#9FD0B1', text: '#14532D' },
  warning: { fill: '#FBEFD9', border: '#E8C98A', text: '#7A4E00' },
  error: { fill: '#F8E1E4', border: '#E3A3AD', text: '#7F1424' },
  info: { fill: '#E8EDF4', border: '#B7C4D6', text: '#1F4E8C' },
} as const;

/** Translucent white on the navy top app bar: its divider, avatar ring and pressed fill. */
export const onNavy = {
  divider: 'rgba(255, 255, 255, 0.24)',
  avatarBorder: 'rgba(255, 255, 255, 0.5)',
  pressed: 'rgba(255, 255, 255, 0.1)',
} as const;

/** Structural rules of the private-banking chrome, section 5.3.1. */
export const rules = {
  /** Navy rule on the top edge of a card. */
  cardTop: 2,
  /** Navy border on the top edge of a dialog or sheet. */
  overlayTop: 3,
  /** Inset line that marks the active destination. */
  activeIndicator: 2,
  /** Gold rule under the top app bar. */
  topAppBar: 2,
} as const;

/**
 * Categorical series of the project-owned charts, from the accepted dashboard design (#63): navy,
 * slate blue, bronze, light blue, grey. Five at most, because section 10 groups everything past
 * the fourth category as `Khác`. Every series also carries a direct label, so colour is never the
 * only carrier of meaning.
 */
export const chartSeries = ['#0A2240', '#3E5F8A', '#8A6A3F', '#7FA0C4', '#B9C0CA'] as const;

/** Background zones of the debt-ratio scale: the system reference zone and the rest. */
export const chartZones = {
  within: '#CFE5D6',
  beyond: '#F1D9A8',
} as const;
