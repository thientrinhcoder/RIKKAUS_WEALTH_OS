import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { formatDecimal, formatMoney } from '@/money';
import { formatDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  AMOUNT_PREFILL_NOTES,
  GOAL_TYPE_DECISIONS,
  GOAL_TYPE_LABELS,
  isGoalType,
  type GoalType,
} from './goal-catalog';
import { GoalForm } from './goal-form';
import { toGoalBody } from './goal-form-model';
import { goalListHref } from './goal-list-memory';
import { GOAL_CREATE_ROUTE } from './goal-list-screen';
import { TemplatePrefiller } from './goal-prefill';
import { useCreateGoalMutation, useGoalTemplatesQuery } from './goal-queries';
import type { GoalTemplate } from './goal-schema';

/** `3%`, `0%`, `7,5%`: the template's suggested return as the design writes it. */
function returnText(template: GoalTemplate): string {
  return `${formatDecimal(template.defaultExpectedAnnualReturnPercent, {
    maxFractionDigits: 2,
    fractionStyle: 'trim',
  })}%`;
}

function TemplatesFailure({
  error,
  onRetry,
  onBack,
}: {
  error: unknown;
  onRetry: () => void;
  onBack: () => void;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message="Không tải được bảy mẫu mục tiêu"
      onRetry={onRetry}
      onSafeReturn={onBack}
      preserved={[failure.message, 'Chưa có mục tiêu nào được tạo.', failure.referenceLabel]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel="Về danh sách"
      testID="goal-templates-error"
      variant={failure.variant}
    />
  );
}

/**
 * Step one of create: the seven templates exactly as `GET /api/v1/goal-templates` serves them, in
 * its order. Each card says what it pre-fills, the suggested return and the suggested horizon.
 * Choosing one opens the form as its own URL, so back returns here.
 */
function TemplatePicker({
  templates,
  onChoose,
  onCancel,
}: {
  templates: GoalTemplate[];
  onChoose: (type: GoalType) => void;
  onCancel: () => void;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.group} testID="goal-template-list">
      {templates.map((template) => {
        const label = GOAL_TYPE_LABELS[template.type];
        const facts = `${AMOUNT_PREFILL_NOTES[template.amountPrefill]} · lợi suất gợi ý ${returnText(template)} · thời hạn gợi ý ${template.defaultHorizonMonths} tháng`;

        return (
          <CardShell
            accessibilityLabel={`${label}. ${facts}. ${GOAL_TYPE_DECISIONS[template.type]}`}
            key={template.type}
            onPress={() => onChoose(template.type)}
            testID={`goal-template-${template.type}`}
          >
            <Text variant="titleMedium">{label}</Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {facts}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {GOAL_TYPE_DECISIONS[template.type]}
            </Text>
          </CardShell>
        );
      })}
      <View style={styles.actions}>
        <ActionButton onPress={onCancel} testID="goal-template-cancel" variant="text">
          Hủy
        </ActionButton>
      </View>
    </View>
  );
}

export function GoalCreateScreen({ type }: { type: string | undefined }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const templates = useGoalTemplatesQuery();
  const create = useCreateGoalMutation();
  const theme = useAppTheme();

  const toList = () => router.replace(goalListHref() as never);
  const chosen = isGoalType(type) ? type : null;

  /** Only the picker has a back control; the form leaves through its own `Hủy`, which guards drafts. */
  const back =
    chosen === null ? (
      <View style={styles.back}>
        <ActionButton icon="arrow-left" onPress={toList} testID="goal-create-back" variant="text">
          Danh sách mục tiêu
        </ActionButton>
      </View>
    ) : null;

  let body: React.ReactNode;

  if (templates.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải bảy mẫu mục tiêu"
        lines={7}
        reservedHeight={480}
        statusLabel="Đang tải"
        testID="goal-templates-loading"
      />
    );
  } else if (templates.data === undefined) {
    body = (
      <TemplatesFailure
        error={templates.error}
        onBack={toList}
        onRetry={() => void templates.refetch()}
      />
    );
  } else if (chosen === null) {
    body = (
      <TemplatePicker
        onCancel={toList}
        onChoose={(next) => router.push(`${GOAL_CREATE_ROUTE}?type=${next}`)}
        templates={templates.data}
      />
    );
  } else {
    const template = templates.data.find((candidate) => candidate.type === chosen);

    body =
      template === undefined ? (
        <TemplatesFailure
          error={new Error('template missing')}
          onBack={toList}
          onRetry={() => router.replace(GOAL_CREATE_ROUTE)}
        />
      ) : (
        <TemplatePrefiller template={template}>
          {(prefill) => (
            <GoalForm
              basis={prefill.basis}
              initialValues={prefill.values}
              mode="create"
              onLeave={toList}
              onSubmit={async (values) => {
                const goal = await create.mutateAsync(toGoalBody(values));

                snackbar.show({
                  message: `Đã lưu mục tiêu “${goal.name}”: ${formatMoney(goal.targetAmount, 'VND')} đến ${formatDate(goal.targetDate)}.`,
                });
                router.replace(`/goals/${goal.id}`);
              }}
              submitLabel="Lưu mục tiêu"
              testID="goal-create-form"
            />
          )}
        </TemplatePrefiller>
      );
  }

  return (
    <View style={styles.screen} testID={chosen === null ? 'goal-template-picker' : 'goal-create'}>
      {back}
      <ScreenHeading>{chosen === null ? 'Chọn mẫu mục tiêu' : 'Tạo mục tiêu'}</ScreenHeading>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {chosen === null
          ? 'Bảy mẫu dùng cùng một biểu mẫu và cùng một bộ trường. Mẫu chỉ điền sẵn giá trị gợi ý; bạn sửa được mọi giá trị sau khi chọn.'
          : `Mẫu: ${GOAL_TYPE_LABELS[chosen]} · cùng bộ trường với mọi mẫu khác`}
      </Text>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  back: {
    alignItems: 'flex-start',
  },
  group: {
    gap: spacing.sm,
  },
  actions: {
    alignItems: 'flex-start',
  },
});
