import { Platform, type ViewStyle } from 'react-native';

/**
 * The three approved elevation recipes from docs/design-guidelines.md section 5.3.
 * Borders are preferred over shadows for ordinary grouping, so `flat` carries no shadow.
 */

export interface ElevationRecipe {
  /** React Native Paper elevation level, or the platform equivalent. */
  level: 0 | 1 | 3;
  /** CSS shadow for the web target; null where no shadow is approved. */
  webShadow: string | null;
}

export interface ModalElevationRecipe extends ElevationRecipe {
  scrim: string;
}

export const elevation = {
  flat: {
    level: 0,
    webShadow: null,
  },
  raisedCard: {
    level: 1,
    webShadow: '0 1px 2px rgba(10, 34, 64, 0.06), 0 8px 24px rgba(10, 34, 64, 0.08)',
  },
  modal: {
    level: 3,
    webShadow: '0 24px 48px rgba(10, 34, 64, 0.28)',
    scrim: 'rgba(10, 34, 64, 0.62)',
  },
} as const satisfies {
  flat: ElevationRecipe;
  raisedCard: ElevationRecipe;
  modal: ModalElevationRecipe;
};

/**
 * Paper's Surface draws MD3's neutral shadow for a level, not the navy recipe above. On web the
 * approved CSS shadow is applied instead and Paper's level drops to 0; native keeps Paper's
 * `elevation` as the platform fallback.
 */
export function surfaceElevation(recipe: ElevationRecipe): {
  level: ElevationRecipe['level'];
  style: ViewStyle | undefined;
} {
  if (Platform.OS === 'web') {
    return {
      level: 0,
      style: recipe.webShadow === null ? undefined : ({ boxShadow: recipe.webShadow } as ViewStyle),
    };
  }

  return { level: recipe.level, style: undefined };
}
