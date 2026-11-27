import { useTranslation } from 'react-i18next';

import { SettingsItem } from '@/components/screens/profile/SettingsItem';
import { Screen } from '@/components/shared/layout';
import { useAppUpdate } from '@/hooks/utils/useAppUpdate';

export default function SettingsScreen() {
  const { t } = useTranslation(['common', 'profile']);
  const update = useAppUpdate();
  // "1.0.0 · preview · 1a2b3c4": which build and OTA update QA is looking at. Tap checks.
  const version = [
    update.current.version,
    update.current.channel,
    update.current.embedded ? t('profile:version.embedded') : update.current.updateId?.slice(0, 7),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Screen scroll>
      <SettingsItem
        title={t('profile:version.title')}
        value={version}
        onPress={() => void update.check()}
      />
    </Screen>
  );
}
