import {
  fontAssets,
  SANS_FAMILY_BY_WEIGHT,
  SERIF_FAMILY_BY_WEIGHT,
  sansFamilyFor,
} from '@/ui/fonts';
import { appTheme } from '@/ui/theme';
import { NUMERIC_TYPOGRAPHY_ROLES, typographyRoles } from '@/ui/typography';

describe('bundled font assets', () => {
  it('resolves every bundled family to a real asset rather than undefined', () => {
    for (const [family, asset] of Object.entries(fontAssets)) {
      expect(asset).toBeDefined();
      expect(family).toMatch(/^(Inter|SourceSerif4)_/);
    }
  });

  it('bundles exactly the three sans and three serif weights the approved roles use', () => {
    expect(Object.keys(fontAssets)).toHaveLength(6);
    expect(SANS_FAMILY_BY_WEIGHT).toEqual({
      '400': 'Inter_400Regular',
      '500': 'Inter_500Medium',
      '600': 'Inter_600SemiBold',
    });
    expect(SERIF_FAMILY_BY_WEIGHT).toEqual({
      '300': 'SourceSerif4_300Light',
      '400': 'SourceSerif4_400Regular',
      '500': 'SourceSerif4_500Medium',
    });
  });

  it('registers every family a typography role asks for', () => {
    for (const role of Object.values(typographyRoles)) {
      expect(Object.keys(fontAssets)).toContain(role.fontFamily);
    }
  });
});

describe('weight selection', () => {
  it('names the family for a weight, because expo-font cannot switch weight by fontWeight', () => {
    expect(sansFamilyFor('400')).toBe('Inter_400Regular');
    expect(sansFamilyFor('500')).toBe('Inter_500Medium');
    expect(sansFamilyFor('600')).toBe('Inter_600SemiBold');
  });

  it('gives every sans role the family matching its own declared weight', () => {
    for (const [name, role] of Object.entries(typographyRoles)) {
      if (name === 'display') continue;
      expect(role.fontFamily).toBe(sansFamilyFor(role.fontWeight as never));
    }
  });

  it('keeps every numeric role except the display hero on the bundled sans', () => {
    for (const role of NUMERIC_TYPOGRAPHY_ROLES) {
      if (role === 'display') continue;
      expect(Object.values(SERIF_FAMILY_BY_WEIGHT)).not.toContain(typographyRoles[role].fontFamily);
    }
  });

  it('puts only the display role on the serif, at its light weight', () => {
    const serif = Object.values(SERIF_FAMILY_BY_WEIGHT) as string[];
    const serifRoles = Object.entries(typographyRoles)
      .filter(([, role]) => serif.includes(role.fontFamily))
      .map(([name]) => name);

    expect(serifRoles).toEqual(['display']);
    expect(typographyRoles.display.fontFamily).toBe(SERIF_FAMILY_BY_WEIGHT['300']);
  });
});

describe('no text can escape the bundled family', () => {
  const bundled = Object.keys(fontAssets);

  it('covers every Paper typescale variant, not only the eight approved roles', () => {
    const variants = Object.entries(appTheme.fonts).filter(
      ([, style]) => style !== null && typeof style === 'object',
    );

    expect(variants.length).toBeGreaterThan(typographyRoles ? 8 : 0);

    for (const [variant, style] of variants) {
      const family = (style as { fontFamily?: string }).fontFamily;

      expect({ variant, family }).toEqual({ variant, family: expect.any(String) });
      expect(bundled).toContain(family);
    }
  });

  it('never leaves a variant on a default platform family', () => {
    for (const [, style] of Object.entries(appTheme.fonts)) {
      if (style === null || typeof style !== 'object') {
        continue;
      }

      const family = (style as { fontFamily?: string }).fontFamily ?? '';

      expect(family).not.toMatch(/Roboto|System|Helvetica|Arial|sans-serif/i);
    }
  });
});
