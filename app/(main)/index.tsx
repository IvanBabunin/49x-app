import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InlineNotice } from '@/components/screens/assignments/InlineNotice';
import { NextUpCard } from '@/components/screens/assignments/NextUpCard';
import { ScheduleList } from '@/components/screens/assignments/ScheduleList';
import { ScheduleSkeleton } from '@/components/screens/assignments/ScheduleSkeleton';
import { EmptyState, ErrorState, Screen } from '@/components/shared/layout';
import { Button, Snackbar } from '@/components/shared/ui';
import { buildSchedule } from '@/helpers/assignment/schedule';
import { formatClock } from '@/helpers/format/assignment-time';
import { ROUTES } from '@/helpers/routes';
import { useAssignments } from '@/hooks/api/assignments/useAssignments';
import { useChangeNotice } from '@/hooks/ui/useChangeNotice';
import { useStatusStep } from '@/hooks/ui/useStatusStep';
import { useNow } from '@/hooks/utils/useNow';

const NOW_TICK_MS = 30_000;

export default function AssignmentsScreen() {
  const { t } = useTranslation('assignments');
  const router = useRouter();
  const list = useAssignments();
  const all = useMemo(() => list.data ?? [], [list.data]);
  const now = useNow(NOW_TICK_MS);
  const schedule = useMemo(() => buildSchedule(all, now), [all, now]);
  const step = useStatusStep(all);
  const notice = useChangeNotice(list.data);
  const [refreshing, setRefreshing] = useState(false);
  const [barHeight, setBarHeight] = useState(0);
  const insets = useSafeAreaInsets();

  const open = (id: string) => router.push(ROUTES.ASSIGNMENT(id));
  const refresh = async () => {
    setRefreshing(true);
    await list.refetch();
    setRefreshing(false);
  };

  if (list.isPending) {
    return (
      <Screen padded={false}>
        <ScheduleSkeleton />
      </Screen>
    );
  }

  if (!list.data) {
    return (
      <Screen>
        <ErrorState message={t('loadError')} onRetry={() => void list.refetch()} />
      </Screen>
    );
  }

  if (list.data.length === 0) {
    return (
      <Screen>
        <EmptyState
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button
              title={t('empty.refresh')}
              variant="secondary"
              loading={refreshing}
              onPress={() => void refresh()}
            />
          }
        />
      </Screen>
    );
  }

  const { nextUp } = schedule;
  const changed = notice.assignment;

  return (
    <Screen padded={false} edges={nextUp ? [] : ['bottom']}>
      <ScheduleList
        schedule={schedule}
        now={now}
        refreshing={refreshing}
        onRefresh={() => void refresh()}
        onOpen={open}
        header={
          <>
            {list.isError ? (
              <InlineNotice
                icon="signal-off"
                message={t('offline', { time: formatClock(new Date(list.dataUpdatedAt)) })}
              />
            ) : null}
            {changed ? (
              <InlineNotice
                icon="bell-ring-outline"
                urgent
                message={t('notice.changed', { id: changed.id.toUpperCase() })}
                actionLabel={t('notice.review')}
                onPress={() => {
                  notice.dismiss();
                  open(changed.id);
                }}
              />
            ) : null}
          </>
        }
      />
      {nextUp ? (
        <View onLayout={(e) => setBarHeight(e.nativeEvent.layout.height - insets.bottom)}>
          <NextUpCard
            assignment={nextUp}
            all={all}
            now={now}
            loading={step.pendingId === nextUp.id}
            bottomInset={insets.bottom}
            onAdvance={() => step.advance(nextUp)}
            onOpen={open}
          />
        </View>
      ) : null}
      <Snackbar {...step.snackbar} offset={nextUp ? barHeight : 0} />
    </Screen>
  );
}
