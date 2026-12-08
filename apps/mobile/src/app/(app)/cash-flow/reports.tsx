import { CashFlowReportScreen } from '@/features/cash-flow-reports';

/**
 * `Báo cáo dòng tiền`: one month's income, expenses, net, composition and passive income, at
 * `/cash-flow/reports?month=YYYY-MM`. The composition, group and passive views are query
 * parameters of the same address.
 */
export default function CashFlowReportsRoute() {
  return <CashFlowReportScreen />;
}
