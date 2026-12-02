import { Platform } from 'react-native';

/**
 * Moves focus to a form control by its test id, for the form kit's focus-first-invalid step.
 *
 * The kit's fields do not forward a ref to their input, so on web the rendered input is found
 * through the `data-testid` react-native-web writes for `testID`. Native has no document; there
 * the inline error and the error summary still carry the failure, and the summary's entries move
 * the screen reader to the field.
 */
export function focusFieldByTestId(testID: string): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  const node = document.querySelector<HTMLElement>(`[data-testid="${testID}"]`);

  node?.focus();
}
