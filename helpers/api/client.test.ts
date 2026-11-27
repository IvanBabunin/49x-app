import { AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';

import { tokenStorage } from '@/helpers/storage';

import { http, httpAdapters, setUnauthorizedHandler } from './client';
import { ApiError } from './errors';

type Reply = { status: number; data?: unknown } | Error;
type Handler = (config: AxiosRequestConfig) => Reply | Promise<Reply>;

const calls: AxiosRequestConfig[] = [];

function respond(handler: Handler) {
  httpAdapters.set(async (config) => {
    calls.push(config);
    const reply = await handler(config);
    if (reply instanceof Error) throw reply;
    const response = {
      status: reply.status,
      statusText: '',
      headers: {},
      config,
      data: reply.data,
    } as AxiosResponse;
    if (reply.status >= 400) {
      throw new AxiosError('fail', String(reply.status), config as never, null, response);
    }
    return response;
  });
}

const ok = (data: unknown) => ({ status: 200, data });
const fail = (status: number, message: string | string[] = 'x') => ({
  status,
  data: { statusCode: status, message, error: 'Error' },
});
const networkError = () => new AxiosError('Network Error', 'ERR_NETWORK');
const auth = (config: AxiosRequestConfig) =>
  (config.headers as { Authorization?: string } | undefined)?.Authorization;

const onUnauthorized = jest.fn();

beforeEach(async () => {
  calls.length = 0;
  onUnauthorized.mockReset();
  setUnauthorizedHandler(onUnauthorized);
  await tokenStorage.clear();
});

describe('http responses and errors', () => {
  it('returns the response body', async () => {
    respond(() => ok({ id: 1 }));

    await expect(http.get('/auth/me')).resolves.toEqual({ id: 1 });
  });

  it('drops null and undefined query params', async () => {
    respond(() => ok(null));

    await http.get('/sales', { query: { a: 1, b: undefined, c: null } });

    expect(calls[0].params).toEqual({ a: 1 });
  });

  it('attaches the Bearer token only when one is stored', async () => {
    respond(() => ok(null));

    await http.get('/auth/me');
    await tokenStorage.set({ accessToken: 'A1', refreshToken: 'R1' });
    await http.get('/auth/me');

    expect(auth(calls[0])).toBeUndefined();
    expect(auth(calls[1])).toBe('Bearer A1');
  });

  it('never sends the token to public endpoints or absolute URLs', async () => {
    await tokenStorage.set({ accessToken: 'A1', refreshToken: 'R1' });
    respond(() => ok(null));

    await http.post('/auth/login', { body: {} });
    await http.get('https://other.host/x');

    expect(auth(calls[0])).toBeUndefined();
    expect(auth(calls[1])).toBeUndefined();
  });

  it('builds ApiError from the NestJS error body', async () => {
    respond(() => fail(401, 'Invalid credentials'));

    const error = await http.post('/auth/login', { body: {} }).catch((e: ApiError) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 401, code: 'HTTP_401', message: 'Invalid credentials' });
  });

  it('joins validation messages', async () => {
    respond(() => fail(400, ['email must be an email', 'password is too short']));

    const error = (await http.post('/profile', { body: {} }).catch((e: ApiError) => e)) as ApiError;

    expect(error.message).toBe('email must be an email, password is too short');
  });

  it('maps a network failure to a network ApiError', async () => {
    respond(networkError);

    const error = await http.get('/auth/me').catch((e: ApiError) => e);

    expect(error).toMatchObject({ status: 0, isNetwork: true });
  });

  it('does not report a non-HTTP failure as a network error', async () => {
    respond(() => new TypeError('boom'));

    const error = (await http.get('/auth/me').catch((e: ApiError) => e)) as ApiError;

    expect(error).toMatchObject({ code: 'UNKNOWN', isNetwork: false });
  });

  it('marks a cancelled request as cancelled, not network', async () => {
    respond(() => new AxiosError('canceled', 'ERR_CANCELED'));

    const error = (await http.get('/auth/me').catch((e: ApiError) => e)) as ApiError;

    expect(error).toMatchObject({ code: 'CANCELED', isNetwork: false });
  });

  it('resolves undefined for an empty body', async () => {
    respond(() => ({ status: 204, data: '' }));

    await expect(http.delete('/x')).resolves.toBeUndefined();
  });

  it('keeps the status for a non-JSON error body', async () => {
    respond(() => ({ status: 502, data: '<html>bad gateway</html>' }));

    const error = await http.get('/auth/me').catch((e: ApiError) => e);

    expect(error).toMatchObject({ status: 502, code: 'HTTP_502' });
  });

  it('passes FormData through without a JSON content type', async () => {
    respond(() => ok(null));
    const form = new FormData();
    form.append('a', '1');

    await http.post('/upload', { body: form });

    expect(calls[0].data).toBe(form);
    expect(String((calls[0].headers as Record<string, unknown>)['Content-Type'] ?? '')).not.toMatch(
      /json/,
    );
  });

  it('does not leak the password or token through the error', async () => {
    await tokenStorage.set({ accessToken: 'SECRET_TOKEN', refreshToken: 'R1' });
    respond(() => fail(500));

    const error = (await http
      .post('/profile', { body: { password: 'SECRET_PASSWORD' } })
      .catch((e: ApiError) => e)) as ApiError;

    const serialized = JSON.stringify(error) + String(error.stack) + Object.keys(error).join();
    expect(serialized).not.toContain('SECRET_PASSWORD');
    expect(serialized).not.toContain('SECRET_TOKEN');
  });
});

describe('token refresh', () => {
  beforeEach(async () => {
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: 'R1' });
  });

  it('refreshes once and retries with the rotated token', async () => {
    respond((config) => {
      if (config.url === '/auth/refresh') return ok({ accessToken: 'NEW', refreshToken: 'R2' });
      return auth(config) === 'Bearer NEW' ? ok({ id: 1 }) : fail(401);
    });

    await expect(http.get('/auth/me')).resolves.toEqual({ id: 1 });
    expect(await tokenStorage.get()).toBe('NEW');
    expect(await tokenStorage.getRefresh()).toBe('R2');
  });

  it('shares one refresh between parallel 401s', async () => {
    respond((config) => {
      if (config.url === '/auth/refresh') return ok({ accessToken: 'NEW', refreshToken: 'R2' });
      return auth(config) === 'Bearer NEW' ? ok(config.url) : fail(401);
    });

    await expect(Promise.all([http.get('/a'), http.get('/b')])).resolves.toEqual(['/a', '/b']);
    expect(calls.filter((c) => c.url === '/auth/refresh')).toHaveLength(1);
  });

  it('signs out when the request is still 401 after a successful refresh', async () => {
    respond((config) =>
      config.url === '/auth/refresh' ? ok({ accessToken: 'NEW', refreshToken: 'R2' }) : fail(401),
    );

    await expect(http.get('/auth/me')).rejects.toMatchObject({ status: 401 });
    expect(calls.filter((c) => c.url === '/auth/refresh')).toHaveLength(1);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(await tokenStorage.getRefresh()).toBeNull();
  });

  it('never refreshes or sends the token for a 401 from an absolute URL', async () => {
    respond(() => fail(401));

    await expect(http.get('https://cdn.other.host/x')).rejects.toMatchObject({ status: 401 });
    expect(calls).toHaveLength(1);
    expect(auth(calls[0])).toBeUndefined();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('retries with the already refreshed token instead of refreshing again', async () => {
    respond(async (config) => {
      if (auth(config) === 'Bearer NEW') return ok('done');
      // Another request refreshed while this one (sent with OLD) was in flight.
      await tokenStorage.set({ accessToken: 'NEW', refreshToken: 'R2' });
      return fail(401);
    });

    await expect(http.get('/auth/me')).resolves.toBe('done');
    expect(calls.some((c) => c.url === '/auth/refresh')).toBe(false);
  });

  it('signs out once when the server rejects the refresh token', async () => {
    respond(() => fail(401));

    await Promise.all([
      expect(http.get('/a')).rejects.toMatchObject({ status: 401 }),
      expect(http.get('/b')).rejects.toMatchObject({ status: 401 }),
    ]);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(await tokenStorage.get()).toBeNull();
    expect(await tokenStorage.getRefresh()).toBeNull();
  });

  it.each([
    ['network error', networkError],
    ['503', () => fail(503)],
    ['429', () => fail(429)],
  ])('keeps the tokens when refresh fails with a %s', async (_, refreshReply) => {
    respond((config) => (config.url === '/auth/refresh' ? refreshReply() : fail(401)));

    await expect(http.get('/auth/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(await tokenStorage.getRefresh()).toBe('R1');
  });

  it('signs out without calling refresh when no refresh token is stored', async () => {
    await tokenStorage.clear();
    await tokenStorage.set({ accessToken: 'OLD', refreshToken: '' });
    respond(() => fail(401));

    await expect(http.get('/auth/me')).rejects.toMatchObject({ status: 401 });
    expect(calls.some((c) => c.url === '/auth/refresh')).toBe(false);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('never refreshes on a 401 from a public endpoint', async () => {
    respond(() => fail(401));

    await expect(http.post('/auth/login', { body: {} })).rejects.toMatchObject({ status: 401 });
    expect(calls).toHaveLength(1);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('clears tokens written after a sign-out landed between the two writes', async () => {
    const SecureStore = jest.requireMock<{ setItemAsync: jest.Mock }>('expo-secure-store');
    const original = SecureStore.setItemAsync.getMockImplementation()!;
    SecureStore.setItemAsync.mockImplementation(async (key: string, value: string) => {
      if (key === 'auth.refreshToken' && value === 'R2') await tokenStorage.clear();
      return original(key, value);
    });
    respond((config) =>
      config.url === '/auth/refresh' ? ok({ accessToken: 'NEW', refreshToken: 'R2' }) : fail(401),
    );

    await http.get('/auth/me').catch(() => undefined);
    SecureStore.setItemAsync.mockImplementation(original);

    expect(await tokenStorage.get()).toBeNull();
    expect(await tokenStorage.getRefresh()).toBeNull();
  });

  it('does not write tokens back when signed out during a refresh', async () => {
    let releaseRefresh: () => void = () => {};
    respond(async (config) => {
      if (config.url !== '/auth/refresh') return fail(401);
      await new Promise<void>((resolve) => (releaseRefresh = resolve));
      return ok({ accessToken: 'NEW', refreshToken: 'R2' });
    });

    const pending = http.get('/auth/me').catch(() => undefined);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await tokenStorage.clear();
    releaseRefresh();
    await pending;

    expect(await tokenStorage.get()).toBeNull();
    expect(await tokenStorage.getRefresh()).toBeNull();
  });
});
