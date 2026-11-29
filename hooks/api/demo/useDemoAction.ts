import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { demoApi } from '@/api/demo';
import { queryKeys } from '@/helpers/api/query-keys';
import type { DispatchChangeResponse } from '@/types/models/demo';

export type DemoAction =
  | { type: 'dispatchChange' }
  | { type: 'reset' }
  | { type: 'empty' }
  | { type: 'offline'; enabled: boolean };

/** Demo controls: each one changes the mock server, then the schedule is fetched again. */
export function useDemoAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (action: DemoAction): Promise<DispatchChangeResponse | undefined> => {
      switch (action.type) {
        case 'dispatchChange':
          return demoApi.dispatchChange();
        case 'reset':
          await demoApi.reset();
          return undefined;
        case 'empty':
          await demoApi.empty();
          return undefined;
        case 'offline': {
          const { offline } = await demoApi.setOffline(action.enabled);
          queryClient.setQueryData(queryKeys.demo.offline(), offline);
          return undefined;
        }
      }
    },
    // Not awaited: the controls are free again as soon as the server answers. Awaiting kept
    // them disabled through the schedule refetch, seconds of retries with "no signal" on.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.demo.offline() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.assignments.all() });
    },
  });
}

/** Whether the mock server currently simulates "no signal". */
export function useDemoOffline() {
  return useQuery({
    queryKey: queryKeys.demo.offline(),
    queryFn: async () => (await demoApi.offline()).offline,
  });
}
