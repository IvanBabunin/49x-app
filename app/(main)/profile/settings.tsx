import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { SettingsItem } from '@/components/screens/profile/SettingsItem';
import { Screen } from '@/components/shared/layout';
import { useAppUpdate } from '@/hooks/utils/useAppUpdate';
import { ROUTES } from '@/helpers/routes';
import { useSettingsStore } from '@/store/settings';

export default function SettingsScreen() {
  const { t } = useTranslation(['common', 'profile']);
  const router = useRouter();
  const language = useSettingsStore((s) => s.language);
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
        title={t('profile:language')}
        value={t(language ? `language.${language}` : 'language.system')}
        onPress={() => router.push(ROUTES.LANGUAGE)}
      />
      <SettingsItem
        title={t('profile:version.title')}
        value={version}
        onPress={() => void update.check()}
      />
    </Screen>
  );
}
