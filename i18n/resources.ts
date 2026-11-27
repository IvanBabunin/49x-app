import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enProfile from './locales/en/profile.json';
import ukAuth from './locales/uk/auth.json';
import ukCommon from './locales/uk/common.json';
import ukProfile from './locales/uk/profile.json';

// New section: add its json for every language and register it here. `en` is the default and
// the source of the typed keys; drop `uk` (and its folder) if the app ships English only.
export const resources = {
  en: { common: enCommon, auth: enAuth, profile: enProfile },
  uk: { common: ukCommon, auth: ukAuth, profile: ukProfile },
} as const;

export const defaultNS = 'common';
export const supportedLanguages = ['en', 'uk'] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];
