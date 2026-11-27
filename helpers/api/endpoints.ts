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
} as const;

/** Endpoints called without a Bearer token; a 401 there is never a session expiry. */
export const PUBLIC_ENDPOINTS: readonly string[] = [
  ENDPOINTS.AUTH.LOGIN,
  ENDPOINTS.AUTH.REFRESH,
  ENDPOINTS.AUTH.LOGOUT,
];
