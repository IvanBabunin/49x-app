import { renderHook, waitFor } from '@testing-library/react-native';

import { setUnauthorizedHandler } from '@/helpers/api/client';
import { tokenStorage } from '@/helpers/storage';
import { cachedUser, useAuthStore } from '@/store/auth';

import { createWrapper, fail, networkError, ok, respond } from './test-utils';
import { useRestoreSession } from './useRestoreSession';

const USER = { id: 'u1', email: 'a@b.co', name: 'Old', phone: '+100', dispatchPhone: '+200' };

beforeEach(async () => {
  setUnauthorizedHandler(() => void useAuthStore.getState().signOut());
  await useAuthStore.getState().signOut();
  useAuthStore.setState({ status: 'restoring' });
});

describe('useRestoreSession', () => {
  it('signs out when no token is stored', async () => {
    renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedOut'));
  });

  it('refreshes an expired access token and keeps the rotated pair', async () => {
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: 'R1' });
    respond((config) => {
      if (config.url === '/auth/refresh') {
        return ok({ accessToken: 'NEW', refreshToken: 'R2' });
      }
      const auth = (config.headers as { Authorization?: string }).Authorization;
      return auth === 'Bearer NEW' ? ok(USER) : fail(401);
    });

    renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedIn'));
    expect(await tokenStorage.get()).toBe('NEW');
    expect(await tokenStorage.getRefresh()).toBe('R2');
  });

  it('signs out when the session is dead', async () => {
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: 'R1' });
    respond(() => fail(401));

    renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedOut'));
    expect(await tokenStorage.getRefresh()).toBeNull();
  });

  it('keeps the tokens and reports a failed restore when offline', async () => {
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: 'R1' });
    respond(networkError);
    jest.spyOn(console, 'warn').mockImplementation(() => {});

    renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

    await waitFor(() => expect(useAuthStore.getState().status).toBe('restoreFailed'));
    expect(await tokenStorage.getRefresh()).toBe('R1');
  });

  it.each([503, 429])('keeps the tokens on a transient %s', async (status) => {
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: 'R1' });
    respond(() => fail(status));
    jest.spyOn(console, 'warn').mockImplementation(() => {});

    renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

    await waitFor(() => expect(useAuthStore.getState().status).toBe('restoreFailed'));
    expect(await tokenStorage.getRefresh()).toBe('R1');
  });

  it.each([403, 404])('signs out instead of looping on a %s', async (status) => {
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: 'R1' });
    respond(() => fail(status));

    renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedOut'));
    expect(await tokenStorage.getRefresh()).toBeNull();
  });

  describe('with the profile from the last session', () => {
    const remembered = () => useAuthStore.getState().signIn(USER);

    it('opens with the last profile, then takes the fresh one', async () => {
      remembered();
      await tokenStorage.set({ accessToken: 'A', refreshToken: 'R1' });
      useAuthStore.setState({ status: 'restoring', user: null });
      respond(() => ok({ ...USER, name: 'Fresh' }));

      renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

      await waitFor(() => expect(useAuthStore.getState().user?.name).toBe('Fresh'));
    });

    it('stays in the app when offline', async () => {
      remembered();
      await tokenStorage.set({ accessToken: 'A', refreshToken: 'R1' });
      useAuthStore.setState({ status: 'restoring', user: null });
      respond(networkError);
      jest.spyOn(console, 'warn').mockImplementation(() => {});

      renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

      await waitFor(() => expect(useAuthStore.getState().status).toBe('signedIn'));
      expect(useAuthStore.getState().user?.email).toBe('a@b.co');
      expect(await tokenStorage.getRefresh()).toBe('R1');
    });

    it('signs out and forgets the profile when the session is dead', async () => {
      remembered();
      await tokenStorage.set({ accessToken: 'A', refreshToken: 'R1' });
      useAuthStore.setState({ status: 'restoring', user: null });
      respond(() => fail(401));

      renderHook(() => useRestoreSession(), { wrapper: createWrapper() });

      await waitFor(() => expect(useAuthStore.getState().status).toBe('signedOut'));
      expect(cachedUser()).toBeNull();
    });
  });
});
