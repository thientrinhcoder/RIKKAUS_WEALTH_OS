import { classifyApiError } from '@/api';
import { ErrorState } from '@/components/feedback';

/**
 * A failed read with `Thử lại`. With a `subject` the title names what failed to load
 * (`Không tải được danh sách thành viên`); an unreachable server gets the membership design's
 * reassurance, every other failure keeps the shared classifier's wording.
 */
export function QueryError({
  error,
  onRetry,
  subject,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  subject?: string;
  testID: string;
}) {
  const failure = classifyApiError(error);
  const unreachable = failure.kind === 'network';

  return (
    <ErrorState
      message={subject ? `Không tải được ${subject}` : failure.title}
      onRetry={onRetry}
      preserved={
        subject && unreachable
          ? 'Máy chủ chưa phản hồi. Chưa có thay đổi nào bị mất.'
          : failure.message
      }
      retryLabel="Thử lại"
      testID={testID}
      variant={failure.variant}
    />
  );
}
