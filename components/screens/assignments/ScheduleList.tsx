import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, SectionList, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import type { Schedule } from '@/helpers/assignment/schedule';
import { dayKeyDiff, formatDayLabel, operatorDayKey } from '@/helpers/format/assignment-time';
import { makeStyles, useTheme } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

import { AssignmentRow } from './AssignmentRow';
import { DayHeader } from './DayHeader';

type ScheduleListProps = {
  schedule: Schedule;
  now: Date;
  refreshing: boolean;
  onRefresh: () => void;
  onOpen: (id: string) => void;
  header?: ReactElement | null;
  /** Room for a sheet floating over the end of the list. */
  bottomInset?: number;
};

type Section = { key: string; title: string; date?: string; urgent: boolean; data: Assignment[] };

/** The day as cards: Needs attention pinned first, then Today (always) and the following days. */
export function ScheduleList({
  schedule,
  now,
  refreshing,
  onRefresh,
  onOpen,
  header,
  bottomInset = 0,
}: ScheduleListProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();
  const today = operatorDayKey(now);

  const dayTitle = (dayKey: string) => {
    const diff = dayKeyDiff(today, dayKey);
    if (diff === 0) return { title: t('days.today'), date: formatDayLabel(dayKey) };
    if (diff === 1) return { title: t('days.tomorrow'), date: formatDayLabel(dayKey) };
    return { title: formatDayLabel(dayKey) };
  };

  const sections: Section[] = [
    ...(schedule.attention.length
      ? [
          {
            key: 'attention',
            title: t('attention.title'),
            date: t('attention.hint'),
            urgent: true,
            data: schedule.attention,
          },
        ]
      : []),
    ...schedule.days.map((day) => ({
      key: day.dayKey,
      ...dayTitle(day.dayKey),
      urgent: false,
      data: day.assignments,
    })),
  ];

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={header}
      renderSectionHeader={({ section }) => (
        <DayHeader
          title={section.title}
          date={section.date}
          count={section.data.length ? t('days.count', { count: section.data.length }) : undefined}
        />
      )}
      renderSectionFooter={({ section }) =>
        section.data.length ? null : (
          <View style={styles.nothing}>
            <Text variant="label" color="textMuted">
              {t('days.nothingToday')}
            </Text>
          </View>
        )
      }
      renderItem={({ item, section }) => (
        <AssignmentRow
          assignment={item}
          now={now}
          showDay={section.urgent}
          onPress={() => onOpen(item.id)}
        />
      )}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.colors.textMuted}
          colors={[theme.colors.primary]}
        />
      }
      // Plain labels on the ground that scroll away; a pinned header would need its own band.
      stickySectionHeadersEnabled={false}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.content,
        { paddingBottom: styles.content.paddingBottom + bottomInset },
      ]}
      scrollIndicatorInsets={bottomInset ? { bottom: bottomInset } : undefined}
    />
  );
}

const useStyles = makeStyles((t) => ({
  content: { paddingBottom: t.spacing.xl },
  nothing: {
    marginHorizontal: t.spacing.lg,
    marginBottom: t.spacing.md,
    paddingVertical: t.spacing.lg,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
}));
