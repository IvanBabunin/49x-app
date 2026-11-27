export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  PROFILE: {
    ROOT: '/profile',
  },
  ASSIGNMENTS: {
    ROOT: '/assignments',
    DETAIL: (id: string) => `/assignments/${encodeURIComponent(id)}`,
    STATUS: (id: string) => `/assignments/${encodeURIComponent(id)}/status`,
    ACKNOWLEDGE: (id: string) => `/assignments/${encodeURIComponent(id)}/acknowledge`,
  },
  /** Demo controls of the mock server; a real backend has none of these. */
  DEV: {
    DISPATCH_CHANGE: '/dev/dispatch-change',
    RESET: '/dev/reset',
    EMPTY: '/dev/empty',
    OFFLINE: '/dev/offline',
  },
} as const;

/** Endpoints called without a Bearer token; a 401 there is never a session expiry. */
export const PUBLIC_ENDPOINTS: readonly string[] = [
  ENDPOINTS.AUTH.LOGIN,
  ENDPOINTS.AUTH.REFRESH,
  ENDPOINTS.AUTH.LOGOUT,
  ENDPOINTS.DEV.OFFLINE,
];
