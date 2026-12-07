import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { formatMoney } from '@/money';
import { sizing, spacing } from '@/ui/tokens';

import { CATEGORY_LABELS, ENTRY_TYPE_LABELS, type EntryType } from './cash-flow-catalog';
import { CashFlowForm } from './cash-flow-form';
import { emptyCashFlowForm, toEntryBody } from './cash-flow-form-model';
import { cashFlowListHref } from './cash-flow-list-memory';
import { useCreateCashFlowEntryMutation } from './cash-flow-queries';

/**
 * `/cash-flow/new-income` and `/cash-flow/new-expense`, the global create action's two cash-flow
 * targets. The route is the user's choice of type; the form still lets them switch it.
 */
export function CashFlowCreateScreen({ entryType }: { entryType: EntryType }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const create = useCreateCashFlowEntryMutation();

  return (
    <View style={styles.screen} testID="cash-flow-create">
      <ScreenHeading>{`Thêm ${ENTRY_TYPE_LABELS[entryType].toLowerCase()}`}</ScreenHeading>
      <CashFlowForm
        initialValues={emptyCashFlowForm(entryType)}
        mode="create"
        onLeave={() => router.replace(cashFlowListHref() as never)}
        onSubmit={async (values) => {
          const entry = await create.mutateAsync(toEntryBody(values));

          snackbar.show({
            message: `Đã lưu ${ENTRY_TYPE_LABELS[entry.entryType].toLowerCase()} “${
              CATEGORY_LABELS[entry.category]
            }” ${formatMoney(entry.amount, entry.currency)}. Báo cáo tháng được cập nhật theo bản ghi này.`,
          });
          router.replace(`/cash-flow/entries/${entry.id}`);
        }}
        submitLabel="Lưu bản ghi"
        testID="cash-flow-create-form"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
});
