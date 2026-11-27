import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { isAxiosError } from 'axios';

/** One request as the dev menu shows it. No headers, bodies or query values: they carry tokens and personal data. */
export type LoggedRequest = {
  id: number;
  method: string;
  path: string;
  /** HTTP status; `null` for a network error or timeout. */
  status: number | null;
  durationMs: number;
  at: number;
};

const LIMIT = 30;

let entries: LoggedRequest[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

type Timed = InternalAxiosRequestConfig & { _startedAt?: number };

function record(config: Timed | undefined, status: number | null) {
  if (!config) return;
  const now = Date.now();
  entries = [
    {
      id: nextId++,
      method: (config.method ?? 'get').toUpperCase(),
      // Presigned upload URLs carry credentials in the query string.
      path: (config.url ?? '').split('?')[0],
      status,
      durationMs: config._startedAt ? now - config._startedAt : 0,
      at: now,
    },
    ...entries,
  ].slice(0, LIMIT);
  listeners.forEach((listener) => listener());
}

/** Dev menu network log: the last requests, newest first. Attached only under `__DEV__`. */
export const requestLog = {
  attach(instance: AxiosInstance) {
    instance.interceptors.request.use((config: Timed) => {
      config._startedAt = Date.now();
      return config;
    });
    instance.interceptors.response.use(
      (response) => {
        record(response.config, response.status);
        return response;
      },
      (error) => {
        if (isAxiosError(error)) record(error.config, error.response?.status ?? null);
        throw error;
      },
    );
  },
  get: () => entries,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  clear() {
    entries = [];
    listeners.forEach((listener) => listener());
  },
};
