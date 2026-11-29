import { useState } from 'react';

import { classifyApiError } from '@/api';
import { Banner } from '@/components/feedback';

interface RefreshFailedBannerProps {
  /** What could not be reloaded, for example `tỷ giá`. */
  subject: string;
  error: unknown;
  onRetry: () => void;
  testID?: string;
}

/**
 * A background reload failed while an earlier answer is still on screen. That answer stays
 * readable, and this notice says it may be out of date and offers a retry, rather than replacing
 * real data with an error state.
 */
export function RefreshFailedBanner({ subject, error, onRetry, testID }: RefreshFailedBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <Banner
      actionLabel="Thử lại"
      icon="cloud-alert-outline"
      message={`Chưa tải lại được ${subject} mới nhất. ${classifyApiError(error).title}. Màn hình đang hiển thị dữ liệu đã tải trước đó.`}
      onAction={onRetry}
      onDismiss={() => setDismissed(true)}
      testID={testID}
      tone="warning"
    />
  );
}
