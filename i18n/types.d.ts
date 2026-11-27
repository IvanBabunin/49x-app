import 'i18next';

import type { defaultNS, resources } from './resources';

// Typed keys: t('auth:login.title') is checked by the compiler.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: (typeof resources)['en'];
  }
}
