import { z } from 'zod';

/**
 * A response field the server sends as JSON `null` when it has no value, while the generated
 * contract declares it only as optional (the API marks it `@Nullable`, which the OpenAPI output
 * does not carry). The schema accepts `null` or a missing key and hands the screen `undefined`
 * for both, so its output stays assignable to the contract type.
 */
export function absentWhenNull<T extends z.ZodType>(schema: T) {
  return schema.nullish().transform((value) => value ?? undefined);
}
