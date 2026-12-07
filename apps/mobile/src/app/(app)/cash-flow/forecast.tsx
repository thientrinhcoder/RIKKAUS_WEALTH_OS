import { useLocalSearchParams } from 'expo-router';

import { ForecastScreen } from '@/features/cash-flow-forecast';

/**
 * `Dòng tiền · Dự báo`: the three-month forecast. `?month=YYYY-MM` opens one month of it,
 * `?view=assumptions` its assumptions and sources, and `?from=YYYY-MM` starts the horizon at a later
 * month; the API decides whether that month is allowed.
 */
export default function ForecastRoute() {
  const params = useLocalSearchParams<{ from?: string; month?: string; view?: string }>();
  const month = typeof params.month === 'string' && params.month !== '' ? params.month : null;
  const from = typeof params.from === 'string' ? params.from : null;
  const view =
    month !== null ? 'month' : params.view === 'assumptions' ? 'assumptions' : 'overview';

  return <ForecastScreen from={from} month={month} view={view} />;
}
