import * as SecureStore from 'expo-secure-store';

// Not migrated to another device through a backup.
const SECURE = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

/** Keychain / Keystore. The web build gets `secure-store.web.ts` instead. */
export const secureStore = {
  get: (key: string) => SecureStore.getItemAsync(key, SECURE),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value, SECURE),
  remove: (key: string) => SecureStore.deleteItemAsync(key, SECURE),
};
