import { classifyApiError } from '@/api';
import { ErrorState } from '@/components/feedback';

/** A failed read with `Thử lại`, worded by the shared error classifier. */
export function QueryError({
  error,
  onRetry,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  testID: string;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message={failure.title}
      onRetry={onRetry}
      preserved={failure.message}
      retryLabel="Thử lại"
      testID={testID}
      variant={failure.variant}
    />
  );
}
