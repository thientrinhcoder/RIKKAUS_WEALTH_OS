import { useRouter } from 'expo-router';

import { SegmentedControl } from '@/components/data';
import { listHref } from '@/features/assets/asset-list-memory';
import { liabilityListHref } from '@/features/liabilities/liability-list-memory';

export type HoldingsView = 'assets' | 'liabilities';

/** Each side's last list URL, search and filters included. */
const ROUTES: Record<HoldingsView, () => string> = {
  assets: listHref,
  liabilities: liabilityListHref,
};

const ITEMS = [
  { value: 'assets', label: 'Tài sản' },
  { value: 'liabilities', label: 'Công nợ' },
] as const;

/**
 * `Tài sản | Công nợ` inside the one `Tài sản & Nợ` destination (section 7.2). Each side is its own
 * URL, so each keeps its own search and filters and back returns to the side the user was on. The
 * switch replaces the history entry: changing sides is a view change, not a step forward.
 */
export function HoldingsSegment({ value }: { value: HoldingsView }) {
  const router = useRouter();

  return (
    <SegmentedControl
      accessibilityLabel="Chọn tài sản hoặc công nợ"
      items={ITEMS}
      onChange={(next) => {
        if (next !== value) router.replace(ROUTES[next as HoldingsView]() as never);
      }}
      testID="holdings-segment"
      value={value}
    />
  );
}
