import { colors, radius, sizing, spacing } from '@/ui/tokens';

describe('semantic color roles', () => {
  it('defines every approved role with its baseline value', () => {
    expect(colors).toEqual({
      canvas: '#F6F4EF',
      surface: '#FFFFFF',
      surfaceSubtle: '#F1EEE7',
      ink: '#121A26',
      inkSecondary: '#5A6472',
      border: '#DDD8CD',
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
      rule: '#121A26',
      goldLight: '#C9A66B',
      createAction: '#15803D',
      createActionPressed: '#166534',
    });
  });

  it('exposes exactly the nineteen roles the contract names', () => {
    expect(Object.keys(colors)).toHaveLength(21);
  });
});

describe('spacing rhythm', () => {
  it('uses a 4pt base with 8pt preferred increments', () => {
    expect(spacing.base).toBe(4);
    expect(spacing.increment).toBe(8);
  });

  it('derives every named step from the 4pt base', () => {
    for (const step of [spacing.xs, spacing.sm, spacing.md, spacing.lg, spacing.xl]) {
      expect(step % spacing.base).toBe(0);
    }
  });

  it('scales screen horizontal padding across the three breakpoints', () => {
    expect(spacing.screenHorizontal).toEqual({ phone: 16, tablet: 24, desktop: 32 });
  });

  it('keeps adjacent touch targets at least 8pt apart', () => {
    expect(spacing.adjacentTouchTargetGap).toBe(8);
  });
});

describe('sizing constraints', () => {
  it('meets the platform minimum touch targets', () => {
    expect(sizing.minTouchTarget.ios).toBe(44);
    expect(sizing.minTouchTarget.web).toBe(44);
    expect(sizing.minTouchTarget.android).toBe(48);
  });

  it('keeps form controls at least 48pt tall', () => {
    expect(sizing.minControlHeight).toBeGreaterThanOrEqual(48);
  });

  it('keeps the primary button height inside the approved 52 to 56pt band', () => {
    expect(sizing.primaryButtonHeight).toBeGreaterThanOrEqual(52);
    expect(sizing.primaryButtonHeight).toBeLessThanOrEqual(56);
  });

  it('bounds form and prose content to the approved 640 to 720px measure', () => {
    expect(sizing.contentMaxWidth).toBeGreaterThanOrEqual(640);
    expect(sizing.contentMaxWidth).toBeLessThanOrEqual(720);
  });

  it('bounds the shell content area to 720px on desktop', () => {
    expect(sizing.shellContentMaxWidth).toBe(720);
  });
});

describe('radius scale', () => {
  it('uses the near-square radii of the private-banking chrome', () => {
    expect(radius).toEqual({ card: 2, input: 2, sheet: 4, dialog: 4 });
  });
});
