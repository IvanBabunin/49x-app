import enAssignments from './locales/en/assignments.json';
import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enProfile from './locales/en/profile.json';

// New section: add its json and register it here. English only: the brief and its users are.
export const resources = {
  en: { common: enCommon, auth: enAuth, assignments: enAssignments, profile: enProfile },
} as const;

export const defaultNS = 'common';
export const supportedLanguages = ['en'] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];
