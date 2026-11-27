import { useMutation, useQueryClient } from '@tanstack/react-query';

import { demoApi } from '@/api/demo';
import { queryKeys } from '@/helpers/api/query-keys';

type DemoAction =
  | { type: 'dispatchChange' }
  | { type: 'reset' }
  | { type: 'empty' }
  | { type: 'offline'; enabled: boolean };

/** Demo controls: each one changes the mock server, then the schedule is fetched again. */
export function useDemoAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (action: DemoAction) => {
      switch (action.type) {
        case 'dispatchChange':
          return demoApi.dispatchChange();
        case 'reset':
          return void (await demoApi.reset());
        case 'empty':
          return void (await demoApi.empty());
        case 'offline':
          return void (await demoApi.setOffline(action.enabled));
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.assignments.all() }),
  });
}
