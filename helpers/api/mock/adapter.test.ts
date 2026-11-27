import { http } from '@/helpers/api/client';
import { ENDPOINTS } from '@/helpers/api/endpoints';
import { ApiError } from '@/helpers/api/errors';
import { tokenStorage } from '@/helpers/storage';
import type { AuthResponse } from '@/types/models/auth';

import { installMockServer } from './adapter';

const list = () => http.get<unknown[]>(ENDPOINTS.ASSIGNMENTS.ROOT);
const setOffline = (enabled: boolean) => http.post(ENDPOINTS.DEV.OFFLINE, { body: { enabled } });

beforeAll(installMockServer);

beforeEach(async () => {
  const { accessToken, refreshToken } = await http.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, {
    body: { identifier: 'driver@dispatch.test', password: 'driver123' },
  });
  await tokenStorage.set({ accessToken, refreshToken });
});

describe('mock server through the real HTTP client', () => {
  it('serves the schedule to a signed-in driver', async () => {
    const rows = await list();
    expect(rows.length).toBeGreaterThan(0);
  });

  it('surfaces mock errors as ApiError with the server code', async () => {
    await expect(
      http.post(ENDPOINTS.ASSIGNMENTS.STATUS('asg-1042'), {
        body: { from: 'not_started', status: 'completed' },
      }),
    ).rejects.toMatchObject({ status: 422, code: 'INVALID_TRANSITION' });
  });

  it('refreshes an expired access token transparently', async () => {
    const refreshToken = (await tokenStorage.getRefresh())!;
    await tokenStorage.set({ accessToken: 'expired', refreshToken });
    await expect(list()).resolves.toBeInstanceOf(Array);
    expect(await tokenStorage.get()).not.toBe('expired');
  });

  it('fails like a dropped connection with no signal', async () => {
    await setOffline(true);
    const error = await list().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).isNetwork).toBe(true);
    await setOffline(false);
  });
});
