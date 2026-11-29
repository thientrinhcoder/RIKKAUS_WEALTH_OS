import Inter_400Regular from '@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf';
import Inter_500Medium from '@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf';
import Inter_600SemiBold from '@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf';
import SourceSerif4_300Light from '@expo-google-fonts/source-serif-4/300Light/SourceSerif4_300Light.ttf';
import SourceSerif4_400Regular from '@expo-google-fonts/source-serif-4/400Regular/SourceSerif4_400Regular.ttf';
import SourceSerif4_500Medium from '@expo-google-fonts/source-serif-4/500Medium/SourceSerif4_500Medium.ttf';

/**
 * The bundled typefaces, per docs/design-guidelines.md section 5.2: Inter for everything
 * functional and Source Serif 4 for the restricted editorial moments.
 *
 * expo-font registers each file under its own family name, so a weight is selected by naming
 * the family rather than by setting fontWeight. Only the weights the approved roles use are
 * bundled; adding more would grow the app for nothing.
 *
 * The imports reach each .ttf directly rather than going through the package index. Importing
 * the index pulls every weight and italic of a family into the bundle.
 */

export type SansWeight = '400' | '500' | '600';
export type SerifWeight = '300' | '400' | '500';

export const SANS_FAMILY_BY_WEIGHT = {
  '400': 'Inter_400Regular',
  '500': 'Inter_500Medium',
  '600': 'Inter_600SemiBold',
} as const satisfies Record<SansWeight, string>;

/**
 * Restricted by section 5.2 to the wordmark, display titles at 24pt or larger, printable cover
 * titles and the net-worth hero. Only the display role defaults to it.
 */
export const SERIF_FAMILY_BY_WEIGHT = {
  '300': 'SourceSerif4_300Light',
  '400': 'SourceSerif4_400Regular',
  '500': 'SourceSerif4_500Medium',
} as const satisfies Record<SerifWeight, string>;

/** The editorial weight used for headlines on the sign-in screen. */
export const SERIF_FAMILY = SERIF_FAMILY_BY_WEIGHT['400'];

/** The wordmark `Rikkaus` in the top app bar and on the sign-in screen. */
export const WORDMARK_FAMILY = SERIF_FAMILY_BY_WEIGHT['500'];

/** Passed to expo-font's loader at app start. */
export const fontAssets = {
  [SANS_FAMILY_BY_WEIGHT['400']]: Inter_400Regular,
  [SANS_FAMILY_BY_WEIGHT['500']]: Inter_500Medium,
  [SANS_FAMILY_BY_WEIGHT['600']]: Inter_600SemiBold,
  [SERIF_FAMILY_BY_WEIGHT['300']]: SourceSerif4_300Light,
  [SERIF_FAMILY_BY_WEIGHT['400']]: SourceSerif4_400Regular,
  [SERIF_FAMILY_BY_WEIGHT['500']]: SourceSerif4_500Medium,
} as const;

export function sansFamilyFor(weight: SansWeight): string {
  return SANS_FAMILY_BY_WEIGHT[weight];
}
