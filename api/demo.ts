import { http } from '@/helpers/api/client';
import { ENDPOINTS } from '@/helpers/api/endpoints';
import type { DispatchChangeResponse } from '@/types/models/demo';

/** Demo controls of the mock server: simulate dispatch, reset data, cut the signal. */
export const demoApi = {
  dispatchChange: () => http.post<DispatchChangeResponse>(ENDPOINTS.DEV.DISPATCH_CHANGE),
  reset: () => http.post<void>(ENDPOINTS.DEV.RESET),
  empty: () => http.post<void>(ENDPOINTS.DEV.EMPTY),
  offline: () => http.get<{ offline: boolean }>(ENDPOINTS.DEV.OFFLINE),
  setOffline: (enabled: boolean) =>
    http.post<{ offline: boolean }>(ENDPOINTS.DEV.OFFLINE, { body: { enabled } }),
};
