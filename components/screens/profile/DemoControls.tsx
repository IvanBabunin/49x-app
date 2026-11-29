import { useTranslation } from 'react-i18next';
import { Switch, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { useDemoAction, useDemoOffline } from '@/hooks/api/demo/useDemoAction';
import { makeStyles, useTheme } from '@/theme';

import { SettingsItem } from './SettingsItem';

type DemoControlsProps = {
  /** Feedback for the driver-facing snackbar of the screen. */
  onResult: (message: string) => void;
};

/** Stand-ins for dispatch and the network, so reviewers can trigger every state. */
export function DemoControls({ onResult }: DemoControlsProps) {
  const { t } = useTranslation('profile');
  const styles = useStyles();
  const theme = useTheme();
  const action = useDemoAction();
  const offline = useDemoOffline();
  // The mock answers after 250-600 ms; until it does, show the position the driver chose.
  const pendingOffline =
    action.isPending && action.variables.type === 'offline' ? action.variables.enabled : undefined;

  const run = (type: 'dispatchChange' | 'reset' | 'empty') =>
    action.mutate(
      { type },
      {
        onSuccess: (result) =>
          onResult(
            result
              ? t(`demo.done.${result.scenario}`, { id: result.assignmentId.toUpperCase() })
              : t(`demo.done.${type === 'reset' ? 'reset' : 'empty'}`),
          ),
        onError: () => onResult(t('demo.failed')),
      },
    );

  return (
    <View style={styles.root}>
      <Text variant="small" color="textMuted" accessibilityRole="header" style={styles.inset}>
        {t('demo.eyebrow')}
      </Text>
      <View style={styles.card}>
        <SettingsItem
          title={t('demo.dispatchChange')}
          hint={t('demo.dispatchChangeHint')}
          onPress={() => run('dispatchChange')}
          disabled={action.isPending}
        />
        <SettingsItem
          divided
          title={t('demo.offline')}
          hint={t('demo.offlineHint')}
          accessory={
            <Switch
              accessibilityLabel={t('demo.offline')}
              value={pendingOffline ?? offline.data ?? false}
              onValueChange={(enabled) => action.mutate({ type: 'offline', enabled })}
              trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
            />
          }
        />
        <SettingsItem
          divided
          title={t('demo.reset')}
          onPress={() => run('reset')}
          disabled={action.isPending}
        />
        <SettingsItem
          divided
          title={t('demo.empty')}
          onPress={() => run('empty')}
          disabled={action.isPending}
        />
      </View>
      <Text variant="caption" color="textMuted" style={styles.inset}>
        {t('demo.intro')}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing.sm },
  inset: { paddingHorizontal: t.spacing.lg },
  card: {
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
    overflow: 'hidden',
  },
}));
