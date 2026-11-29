import { TextInput } from 'react-native-paper';

import { DECIMAL_SEPARATOR } from '@/money/format-number';

import { formatGrouped, parseNumericInput } from '../formatters';
import { TextField, type TextFieldProps } from './text-field';

/**
 * A pasted amount may use "." as its decimal mark (`1250.50`). When one change adds several
 * characters at once, has no comma, and ends in a "." followed by at most `digits` digits, that
 * "." can only be a decimal mark and becomes ",". A single typed "." stays a grouping mark: while
 * typing, `1.2` is the start of `1.250` in the Vietnamese locale (section 8).
 */
function acceptPastedDotDecimal(text: string, previous: string, digits: number): string {
  if (text.length - previous.length < 2 || text.includes(DECIMAL_SEPARATOR)) return text;

  const last = text.lastIndexOf('.');

  if (last === -1 || text.length - last - 1 > digits) return text;

  return `${text.slice(0, last)}${DECIMAL_SEPARATOR}${text.slice(last + 1)}`;
}

/** Drops typed decimals past the limit; a trailing comma stays so typing can continue. */
function limitFractionDigits(normalized: string, digits: number): string {
  const [integerPart, fraction] = normalized.split(DECIMAL_SEPARATOR);

  return fraction === undefined
    ? normalized
    : `${integerPart}${DECIMAL_SEPARATOR}${fraction.slice(0, digits)}`;
}

export interface CurrencyFieldProps extends Omit<
  TextFieldProps,
  'keyboardType' | 'onChangeValue' | 'right' | 'autoCapitalize'
> {
  /**
   * The normalized, unrounded value. Section 9 keeps calculation precision in the stored value
   * while display shows no more precision than a manual valuation supports.
   */
  value: string;
  onChangeValue?: (normalized: string) => void;
  /** Section 9 requires the unit beside the value, not hidden in a placeholder. */
  unit?: string;
  /**
   * Accepts a decimal comma, so `1.250,50` stays `1250,50` rather than collapsing to `125050`.
   * The caller decides from its currency, usually through `currencyInputOptions` in `@/money`.
   */
  allowDecimal?: boolean;
  /** Typed decimals past this are dropped. Only applies with `allowDecimal`. */
  maxFractionDigits?: number;
  /** Section 8 accepts negatives only where the product contract permits them. */
  allowNegative?: boolean;
}

export function CurrencyField({
  value,
  onChangeValue,
  unit = '₫',
  allowNegative = false,
  allowDecimal = false,
  maxFractionDigits = 2,
  ...rest
}: CurrencyFieldProps) {
  const displayed = formatGrouped(value);

  return (
    <TextField
      {...rest}
      autoCapitalize="none"
      keyboardType={allowDecimal ? 'decimal-pad' : 'numeric'}
      onChangeValue={(text) =>
        onChangeValue?.(
          limitFractionDigits(
            parseNumericInput(
              allowDecimal ? acceptPastedDotDecimal(text, displayed, maxFractionDigits) : text,
              {
                allowNegative,
                allowDecimal,
              },
            ),
            maxFractionDigits,
          ),
        )
      }
      right={<TextInput.Affix text={unit} />}
      value={displayed}
    />
  );
}
