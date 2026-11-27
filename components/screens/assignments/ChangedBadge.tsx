import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';
import type { PendingChange } from '@/types/models/assignment';

type ChangedBadgeProps = {
  change: PendingChange;
};

/** Amber: an unacknowledged dispatcher change is something to act on. */
export function ChangedBadge({ change }: ChangedBadgeProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <Text variant="eyebrow" color="onAction" numberOfLines={1} maxFontSizeMultiplier={1.4}>
        {change.kind === 'added' ? t('row.added') : t('row.changed')}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    alignSelf: 'flex-start',
    paddingVertical: t.spacing.xs,
    paddingHorizontal: t.spacing.sm,
    borderRadius: t.radius.sm,
    backgroundColor: t.colors.action,
  },
}));
