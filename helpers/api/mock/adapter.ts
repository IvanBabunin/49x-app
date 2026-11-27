import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios';

import { httpAdapters } from '@/helpers/api/client';
import { storage } from '@/helpers/storage';

import { createMockServer } from './routes';

const server = createMockServer({ store: storage, now: () => new Date() });

// Feels like a network without slowing tests down.
const latency = () => (process.env.NODE_ENV === 'test' ? 0 : 250 + Math.round(Math.random() * 350));

const mockAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, latency()));
  const authorization = String(config.headers?.get?.('Authorization') ?? '');
  const reply = server.handle({
    method: config.method ?? 'get',
    path: config.url ?? '',
    body: config.data,
    token: authorization.replace(/^Bearer /, '') || undefined,
  });

  // Status 0 = "no signal" from the demo toggle: fail like a dropped connection.
  if (reply.status === 0) throw new AxiosError('Network Error', 'ERR_NETWORK', config);

  const response: AxiosResponse = {
    status: reply.status,
    statusText: '',
    headers: {},
    config,
    data: reply.data,
  };
  // A real AxiosError with config and response, or the refresh interceptor and
  // ApiError.fromUnknown would not recognise it.
  if (reply.status >= 400) {
    throw new AxiosError('Request failed', String(reply.status), config, null, response);
  }
  return response;
};

/** Routes every request of the app to the in-app mock server. Remove to use a real API. */
export function installMockServer() {
  httpAdapters.set(mockAdapter);
}
