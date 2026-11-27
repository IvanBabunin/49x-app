import { onlineManager } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';

import { createWrapper } from '@/hooks/api/auth/test-utils';
import { tokenStorage } from '@/helpers/storage';
import { useAuthStore } from '@/store/auth';

import { useDevMenu } from './useDevMenu';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('expo-updates', () => ({
  channel: null,
  runtimeVersion: null,
  updateId: null,
  isEmbeddedLaunch: true,
}));

const ACCESS = 'access-token-0123456789abcdef';
const REFRESH = 'refresh-token-0123456789abcdef';

describe('useDevMenu', () => {
  beforeEach(async () => {
    await tokenStorage.set({ accessToken: ACCESS, refreshToken: REFRESH });
    useAuthStore.setState({ status: 'signedIn' });
    onlineManager.setOnline(true);
  });

  it('shows token previews only and copies the full token', async () => {
    const { result } = renderHook(() => useDevMenu(true), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.tokens.access).toBe('access-token…'));
    expect(result.current.tokens.refresh).toBe('refresh-toke…');

    act(() => result.current.copyToken('access'));
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith(ACCESS);
  });

  it('does not read tokens while closed', async () => {
    const { result } = renderHook(() => useDevMenu(false), { wrapper: createWrapper() });
    await act(async () => {});
    expect(result.current.tokens.access).toBeNull();
  });

  it('toggles the network state for queries', async () => {
    const { result } = renderHook(() => useDevMenu(false), { wrapper: createWrapper() });

    act(() => result.current.setOnline(false));
    expect(onlineManager.isOnline()).toBe(false);
    expect(result.current.online).toBe(false);
  });

  it('expires the access token but keeps the refresh token', async () => {
    const { result } = renderHook(() => useDevMenu(false), { wrapper: createWrapper() });

    await act(() => result.current.expireAccessToken());
    expect(await tokenStorage.get()).toBe('expired-by-dev-menu');
    expect(await tokenStorage.getRefresh()).toBe(REFRESH);
  });
});
