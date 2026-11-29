import { BlurTargetView } from 'expo-blur';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AssignmentDetails } from '@/components/screens/assignments/AssignmentDetails';
import { CallDispatchButton } from '@/components/screens/assignments/CallDispatchButton';
import { ChangeBanner } from '@/components/screens/assignments/ChangeBanner';
import { StatusAction } from '@/components/screens/assignments/StatusAction';
import { EmptyState, ErrorState, Screen } from '@/components/shared/layout';
import { Button, FrostedSheet, Snackbar } from '@/components/shared/ui';
import { isApiError } from '@/helpers/api/errors';
import { isActive } from '@/helpers/assignment/status';
import { ROUTES } from '@/helpers/routes';
import { useAcknowledgeChange } from '@/hooks/api/assignments/useAcknowledgeChange';
import { useAssignments } from '@/hooks/api/assignments/useAssignments';
import { useStatusStep } from '@/hooks/ui/useStatusStep';
import { useNow } from '@/hooks/utils/useNow';
import { makeStyles, useTheme } from '@/theme';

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
  const insets = useSafeAreaInsets();
  const { ambient } = useTheme();
  const blurTarget = useRef<View>(null);

  const header = (
    <Stack.Screen
      options={{ title: id.toUpperCase(), headerRight: () => <CallDispatchButton /> }}
    />
  );

  if (list.isPending) {
    return (
      <Screen scroll contentStyle={styles.center}>
        {header}
        <ActivityIndicator size="large" />
      </Screen>
    );
  }

  if (!list.data) {
    return (
      <Screen scroll>
        {header}
        <ErrorState message={t('loadError')} onRetry={() => void list.refetch()} />
      </Screen>
    );
  }

  if (!assignment) {
    return (
      <Screen scroll>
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

  const hasBar = assignment.status !== 'cancelled';
  // At night the bar is frosted glass, so it floats over the details instead of below them.
  const floating = !!ambient && hasBar;
  // iOS already adds the home-indicator inset to the scroll view (automatic inset adjustment).
  const scrollInset = barHeight + (Platform.OS === 'ios' ? 0 : insets.bottom);

  return (
    // The bar's white sheet runs under the home indicator, so it takes the bottom inset itself.
    <Screen padded={false} edges={hasBar ? [] : ['bottom']}>
      {header}
      <BlurTargetView ref={blurTarget} style={styles.fill}>
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.content,
            floating && { paddingBottom: styles.content.paddingBottom + scrollInset },
          ]}
          scrollIndicatorInsets={floating ? { bottom: scrollInset } : undefined}
        >
          {change ? (
            <ChangeBanner
              change={change}
              loading={acknowledge.isPending}
              error={ackError}
              primary={!isActive(assignment.status)}
              onAcknowledge={() =>
                acknowledge.mutate({ id: assignment.id, revision: change.revision })
              }
            />
          ) : null}
          <AssignmentDetails assignment={assignment} now={now} />
        </ScrollView>
      </BlurTargetView>
      {hasBar ? (
        <FrostedSheet
          blurTarget={blurTarget}
          style={[
            styles.bar,
            floating && styles.floating,
            { paddingBottom: styles.bar.paddingBottom + insets.bottom },
          ]}
          onLayout={(e) => setBarHeight(e.nativeEvent.layout.height - insets.bottom)}
        >
          <StatusAction
            assignment={assignment}
            all={all}
            loading={step.pendingId === assignment.id}
            onAdvance={() => step.advance(assignment)}
            onOpenAssignment={(other) => router.push(ROUTES.ASSIGNMENT(other))}
          />
        </FrostedSheet>
      ) : null}
      <Snackbar {...step.snackbar} offset={hasBar ? barHeight : 0} />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: t.spacing.lg, gap: t.spacing.lg, paddingBottom: t.spacing.xxl },
  bar: {
    paddingHorizontal: t.spacing.lg,
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.lg,
  },
  fill: { flex: 1 },
  floating: { position: 'absolute', left: 0, right: 0, bottom: 0 },
}));
