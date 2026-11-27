import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { FOREGROUND_CHECK_INTERVAL_MS, useAppUpdate } from './useAppUpdate';

const mockState = {
  isUpdatePending: false,
  isDownloading: false,
  isChecking: false,
  checkError: undefined as Error | undefined,
  downloadError: undefined as Error | undefined,
};
const mockCheck = jest.fn();
const mockFetch = jest.fn();
const mockReload = jest.fn();
const mockUpdates = {
  isEnabled: true,
  channel: 'preview',
  updateId: '1a2b3c4d-0000',
  createdAt: null,
  isEmbeddedLaunch: false,
};
jest.mock('expo-updates', () => ({
  get isEnabled() {
    return mockUpdates.isEnabled;
  },
  get channel() {
    return mockUpdates.channel;
  },
  get updateId() {
    return mockUpdates.updateId;
  },
  get createdAt() {
    return mockUpdates.createdAt;
  },
  get isEmbeddedLaunch() {
    return mockUpdates.isEmbeddedLaunch;
  },
  useUpdates: () => mockState,
  checkForUpdateAsync: () => mockCheck(),
  fetchUpdateAsync: () => mockFetch(),
  reloadAsync: () => mockReload(),
}));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.0.0' } }));

let appStateListener: ((state: AppStateStatus) => void) | undefined;
const devFlag = globalThis as unknown as { __DEV__: boolean };

beforeEach(() => {
  devFlag.__DEV__ = false;
  mockUpdates.isEnabled = true;
  Object.assign(mockState, { isUpdatePending: false, checkError: undefined });
  mockCheck.mockReset().mockResolvedValue({ isAvailable: true });
  mockFetch.mockReset().mockResolvedValue({ isNew: true });
  mockReload.mockReset().mockResolvedValue(undefined);
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    appStateListener = listener as (state: AppStateStatus) => void;
    return { remove: jest.fn() } as unknown as ReturnType<typeof AppState.addEventListener>;
  });
  jest.useFakeTimers({ now: new Date('2026-11-12T12:00:00Z') });
});

afterEach(() => {
  devFlag.__DEV__ = true;
  jest.useRealTimers();
});

const foreground = () => act(async () => appStateListener?.('active'));

describe('useAppUpdate', () => {
  it('is off in development builds', async () => {
    devFlag.__DEV__ = true;
    const { result } = renderHook(() => useAppUpdate());

    expect(result.current.status).toBe('off');
    await act(() => result.current.check());
    expect(mockCheck).not.toHaveBeenCalled();
  });

  it('downloads an update found on foreground, at most every 15 minutes', async () => {
    renderHook(() => useAppUpdate());

    await foreground();
    expect(mockCheck).not.toHaveBeenCalled();

    jest.setSystemTime(Date.now() + FOREGROUND_CHECK_INTERVAL_MS);
    await foreground();
    expect(mockCheck).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    await foreground();
    expect(mockCheck).toHaveBeenCalledTimes(1);
  });

  it('keeps running when the check fails', async () => {
    mockCheck.mockRejectedValue(new Error('offline'));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { result } = renderHook(() => useAppUpdate());

    await act(() => result.current.check());

    expect(mockFetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('OTA update check failed'),
      expect.any(Error),
    );
    warn.mockRestore();
  });

  it('reports a downloaded update as ready and restarts into it', async () => {
    mockState.isUpdatePending = true;
    const { result } = renderHook(() => useAppUpdate());

    expect(result.current.ready).toBe(true);
    expect(result.current.current).toMatchObject({ version: '1.0.0', channel: 'preview' });
    await act(() => result.current.restart());
    expect(mockReload).toHaveBeenCalled();
  });
});
