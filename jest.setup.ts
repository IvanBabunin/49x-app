import { setUpTests } from 'react-native-reanimated';

jest.mock('react-native-worklets', () => jest.requireActual('react-native-worklets/src/mock'));

setUpTests();

// MMKV loads Nitro native modules at import time; tests use its in-memory mock.
jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.requireActual('react-native-mmkv/lib/createMMKV/createMockMMKV').createMockMMKV,
}));

// In-memory secure-store: native Keychain/Keystore is unavailable in Jest.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'after-first-unlock-this-device-only',
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void store.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void store.delete(key)),
  };
});

jest.mock('@/config/env', () => ({
  env: { apiUrl: 'https://api.test/api' },
}));

// Screens and data hooks run for a signed-in user by default; tests about sign-in or
// session restore set their own status.
// eslint-disable-next-line @typescript-eslint/no-require-imports
(require('@/store/auth') as typeof import('@/store/auth')).useAuthStore.setState({
  status: 'signedIn',
});
