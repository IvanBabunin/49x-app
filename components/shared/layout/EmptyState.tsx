import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <View style={styles.above} />
      <View style={styles.content}>
        <Text variant="title" align="center" accessibilityRole="header">
          {title}
        </Text>
        {description ? (
          <Text color="textMuted" align="center">
            {description}
          </Text>
        ) : null}
        {action ? <View style={styles.actions}>{action}</View> : null}
      </View>
      <View style={styles.below} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // A third of the free space above, two thirds below: the optical centre, which also stays
  // clear of a large title (iOS insets the scroll content, so true centring sits low).
  root: { flex: 1, padding: t.spacing.xl },
  above: { flex: 1 },
  below: { flex: 2 },
  content: { alignItems: 'center', gap: t.spacing.sm },
  actions: { alignSelf: 'stretch', gap: t.spacing.sm, marginTop: t.spacing.lg },
}));
