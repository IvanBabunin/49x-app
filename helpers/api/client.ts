import {
  create,
  isAxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import { env } from '@/config/env';
import { tokenStorage } from '@/helpers/storage';
import type { AuthTokensResponse, RefreshTokenRequest } from '@/types/models/auth';

import { ENDPOINTS, PUBLIC_ENDPOINTS } from './endpoints';
import { ApiError } from './errors';
import { requestLog } from './request-log';

type Query = Record<string, string | number | boolean | undefined | null>;

type RequestOptions = {
  body?: unknown;
  query?: Query;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Overrides the default timeout, e.g. for uploads on a slow network. */
  timeout?: number;
};

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const TIMEOUT_MS = 30_000;

/**
 * The response body as the app sees it. The default NestJS body is the data itself; if the
 * backend wraps every response (e.g. `{ success, data }`), unwrap it here — the only place.
 */
const unwrap = <T>(body: unknown): T => body as T;

// No Content-Type default: axios sets JSON for objects and leaves FormData to set its boundary.
const instance = create({ baseURL: env.apiUrl, timeout: TIMEOUT_MS });
const refreshInstance = create({ baseURL: env.apiUrl, timeout: TIMEOUT_MS });

// Before the refresh interceptor, so the dev menu sees the first 401 and the retry.
if (__DEV__) {
  requestLog.attach(instance);
  requestLog.attach(refreshInstance);
}

let onUnauthorized: (() => void) | undefined;

/** Called once on startup (providers/) so a dead session signs the user out. */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

// Public endpoints get no Bearer token, and a 401 there is never a session expiry.
const isPublic = (url = '') => PUBLIC_ENDPOINTS.includes(url.split('?')[0]);
// Absolute URLs (presigned uploads, third parties) never get the app's token.
const isAbsolute = (url = '') => /^[a-z]+:\/\//i.test(url);

instance.interceptors.request.use(async (config) => {
  if (!isPublic(config.url) && !isAbsolute(config.url)) {
    const token = await tokenStorage.get();
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

let refreshing: Promise<string> | null = null;
let ending: Promise<void> | null = null;

/** The session is dead: drop the tokens and sign out once, however many requests noticed. */
function endSession() {
  ending ??= (async () => {
    await tokenStorage.clear();
    onUnauthorized?.();
  })().finally(() => {
    ending = null;
  });
  return ending;
}

const SIGNED_OUT = 'SIGNED_OUT';

async function refreshAccessToken(): Promise<string> {
  const generation = tokenStorage.generation();
  try {
    const refreshToken = await tokenStorage.getRefresh();
    if (!refreshToken) throw new ApiError(401, 'NO_REFRESH_TOKEN', 'No refresh token');
    const body: RefreshTokenRequest = { refreshToken };
    const res = await refreshInstance.post(ENDPOINTS.AUTH.REFRESH, body);
    const tokens = unwrap<AuthTokensResponse>(res.data);
    if (tokenStorage.generation() !== generation) {
      throw new ApiError(401, SIGNED_OUT, 'Signed out during refresh');
    }
    await tokenStorage.set(tokens);
    // A sign-out may have cleared storage between the two secure-store writes.
    if (tokenStorage.generation() !== generation) {
      await tokenStorage.clear();
      throw new ApiError(401, SIGNED_OUT, 'Signed out during refresh');
    }
    return tokens.accessToken;
  } catch (error) {
    const failure = ApiError.fromUnknown(error);
    // Only the server rejecting the refresh token means the session is dead;
    // a network error, 5xx or 429 keeps the tokens.
    if ((failure.status === 400 || failure.status === 401) && failure.code !== SIGNED_OUT) {
      await endSession();
    }
    throw failure;
  }
}

const sentToken = (config: InternalAxiosRequestConfig) =>
  String(config.headers.get('Authorization') ?? '').replace(/^Bearer /, '') || null;

instance.interceptors.response.use(undefined, async (error) => {
  const apiError = ApiError.fromUnknown(error);
  const config = (isAxiosError(error) ? error.config : undefined) as RetriableConfig | undefined;

  if (!apiError.isUnauthorized || !config || isPublic(config.url) || isAbsolute(config.url)) {
    throw apiError;
  }

  // Rejected even with a fresh token (inactive user, revoked session): the session is dead.
  if (config._retried) {
    await endSession();
    throw apiError;
  }

  let accessToken: string;
  try {
    // Another request already refreshed after this one was sent: retry with that token.
    const stored = await tokenStorage.get();
    if (stored && stored !== sentToken(config)) {
      accessToken = stored;
    } else {
      // One refresh for every request that got a 401 at the same time.
      refreshing ??= refreshAccessToken().finally(() => {
        refreshing = null;
      });
      accessToken = await refreshing;
    }
  } catch (refreshError) {
    const failure = ApiError.fromUnknown(refreshError);
    throw failure.isUnauthorized || failure.status === 400 ? apiError : failure;
  }

  config._retried = true;
  config.headers.set('Authorization', `Bearer ${accessToken}`);
  return instance.request(config);
});

function dropEmpty(query?: Query) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== undefined && value !== null),
  );
}

async function request<T>(
  method: AxiosRequestConfig['method'],
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const res = await instance.request<unknown>({
    method,
    url,
    data: options.body,
    params: dropEmpty(options.query),
    headers: options.headers,
    signal: options.signal,
    timeout: options.timeout,
  });
  // 204 and empty bodies come back as ''.
  return (res.data === '' || res.data == null ? undefined : unwrap<T>(res.data)) as T;
}

export const http = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, options?: RequestOptions) => request<T>('POST', path, options),
  put: <T>(path: string, options?: RequestOptions) => request<T>('PUT', path, options),
  patch: <T>(path: string, options?: RequestOptions) => request<T>('PATCH', path, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
};

/** Test seam: lets tests fake the network without a mock library. */
export const httpAdapters = {
  set: (adapter: AxiosRequestConfig['adapter']) => {
    instance.defaults.adapter = adapter;
    refreshInstance.defaults.adapter = adapter;
  },
};
