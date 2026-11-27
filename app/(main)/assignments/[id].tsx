import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { AssignmentDetails } from '@/components/screens/assignments/AssignmentDetails';
import { CallDispatchButton } from '@/components/screens/assignments/CallDispatchButton';
import { ChangeBanner } from '@/components/screens/assignments/ChangeBanner';
import { StatusAction } from '@/components/screens/assignments/StatusAction';
import { EmptyState, ErrorState, Screen } from '@/components/shared/layout';
import { Button, Snackbar } from '@/components/shared/ui';
import { isApiError } from '@/helpers/api/errors';
import { ROUTES } from '@/helpers/routes';
import { useAcknowledgeChange } from '@/hooks/api/assignments/useAcknowledgeChange';
import { useAssignments } from '@/hooks/api/assignments/useAssignments';
import { useStatusStep } from '@/hooks/ui/useStatusStep';
import { useNow } from '@/hooks/utils/useNow';
import { makeStyles } from '@/theme';

export default function AssignmentScreen() {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const list = useAssignments();
  const all = useMemo(() => list.data ?? [], [list.data]);
  const assignment = all.find((a) => a.id === id) ?? null;
  const now = useNow();
  const step = useStatusStep(all);
  const acknowledge = useAcknowledgeChange();
  const [barHeight, setBarHeight] = useState(0);

  const header = (
    <Stack.Screen
      options={{ title: id.toUpperCase(), headerRight: () => <CallDispatchButton /> }}
    />
  );

  if (list.isPending) {
    return (
      <Screen contentStyle={styles.center}>
        {header}
        <ActivityIndicator size="large" />
      </Screen>
    );
  }

  if (!list.data) {
    return (
      <Screen>
        {header}
        <ErrorState message={t('loadError')} onRetry={() => void list.refetch()} />
      </Screen>
    );
  }

  if (!assignment) {
    return (
      <Screen>
        {header}
        <EmptyState
          title={t('notFound.title')}
          description={t('notFound.description')}
          action={
            <Button
              title={t('notFound.back')}
              variant="secondary"
              onPress={() => (router.canGoBack() ? router.back() : router.replace(ROUTES.HOME))}
            />
          }
        />
      </Screen>
    );
  }

  const change = assignment.pendingChange;
  const ackError = acknowledge.error
    ? isApiError(acknowledge.error) && acknowledge.error.code === 'STALE_REVISION'
      ? t('change.stale')
      : isApiError(acknowledge.error) && acknowledge.error.isNetwork
        ? t('change.noSignal')
        : t('change.failed')
    : null;

  return (
    <Screen padded={false}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        {change ? (
          <ChangeBanner
            change={change}
            loading={acknowledge.isPending}
            error={ackError}
            onAcknowledge={() =>
              acknowledge.mutate({ id: assignment.id, revision: change.revision })
            }
          />
        ) : null}
        <AssignmentDetails assignment={assignment} now={now} />
      </ScrollView>
      {assignment.status !== 'cancelled' ? (
        <View style={styles.bar} onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
          <StatusAction
            assignment={assignment}
            all={all}
            loading={step.pendingId === assignment.id}
            onAdvance={() => step.advance(assignment)}
            onOpenAssignment={(other) => router.push(ROUTES.ASSIGNMENT(other))}
          />
        </View>
      ) : null}
      <Snackbar {...step.snackbar} offset={assignment.status !== 'cancelled' ? barHeight : 0} />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: t.spacing.lg, gap: t.spacing.lg, paddingBottom: t.spacing.xxl },
  bar: {
    paddingHorizontal: t.spacing.lg,
    paddingTop: t.spacing.md,
    paddingBottom: t.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
}));
