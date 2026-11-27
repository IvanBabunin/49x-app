import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';
import type { PendingChange } from '@/types/models/assignment';

type ChangedBadgeProps = {
  kind: PendingChange['kind'];
};

/** One quiet red line: dispatch changed, added or cancelled this job. */
export function ChangedBadge({ kind }: ChangedBadgeProps) {
  const { t } = useTranslation(['assignments', 'common']);
  const styles = useStyles();
  const label =
    kind === 'added'
      ? t('row.added')
      : kind === 'cancelled'
        ? t('common:status.cancelled')
        : t('row.changed');
  return (
    <View style={styles.root}>
      <Text variant="small" color="notice" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { alignSelf: 'flex-start', marginTop: t.spacing.xs },
}));
