import { notifyManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import type { ReactNode } from 'react';

import { httpAdapters } from '@/helpers/api/client';

// Flush query notifications synchronously so they land inside act().
notifyManager.setScheduler((callback) => callback());

export type Reply = { status: number; data?: unknown } | Error;

export const calls: AxiosRequestConfig[] = [];

export function respond(handler: (config: AxiosRequestConfig) => Reply) {
  httpAdapters.set(async (config) => {
    calls.push(config);
    const reply = handler(config);
    if (reply instanceof Error) throw reply;
    const response = {
      status: reply.status,
      statusText: '',
      headers: {},
      config,
      data: reply.data,
    };
    if (reply.status >= 400) {
      throw new AxiosError(
        'fail',
        String(reply.status),
        config as never,
        null,
        response as AxiosResponse,
      );
    }
    return response as AxiosResponse;
  });
}

export const ok = (data: unknown) => ({ status: 200, data });
export const fail = (status: number) => ({
  status,
  data: { statusCode: status, message: 'x', error: 'Error' },
});
export const networkError = () => new AxiosError('Network Error', 'ERR_NETWORK');

export function createWrapper() {
  const queryClient = new QueryClient({
    // gcTime Infinity: no garbage-collection timers left running after a test.
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}
