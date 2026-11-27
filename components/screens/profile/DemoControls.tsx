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
      <Text variant="eyebrow" color="action">
        {t('demo.eyebrow')}
      </Text>
      <Text variant="caption" color="textMuted">
        {t('demo.intro')}
      </Text>
      <SettingsItem
        title={t('demo.dispatchChange')}
        hint={t('demo.dispatchChangeHint')}
        onPress={() => run('dispatchChange')}
        disabled={action.isPending}
      />
      <SettingsItem
        title={t('demo.offline')}
        hint={t('demo.offlineHint')}
        accessory={
          <Switch
            accessibilityLabel={t('demo.offline')}
            value={offline.data ?? false}
            onValueChange={(enabled) => action.mutate({ type: 'offline', enabled })}
            trackColor={{ true: theme.colors.action, false: theme.colors.border }}
          />
        }
      />
      <SettingsItem
        title={t('demo.reset')}
        onPress={() => run('reset')}
        disabled={action.isPending}
      />
      <SettingsItem
        title={t('demo.empty')}
        onPress={() => run('empty')}
        disabled={action.isPending}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    gap: t.spacing.sm,
    padding: t.spacing.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: t.colors.border,
    borderRadius: t.radius.md,
  },
}));
