import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignmentsApi } from '@/api/assignments';
import { isApiError } from '@/helpers/api/errors';
import { queryKeys } from '@/helpers/api/query-keys';
import type { Assignment } from '@/types/models/assignment';

type Variables = { id: string; revision: number };

/** Confirms the driver saw a dispatcher change. A newer change in the meantime is refetched. */
export function useAcknowledgeChange() {
  const queryClient = useQueryClient();
  const key = queryKeys.assignments.list();

  return useMutation({
    mutationFn: ({ id, revision }: Variables) => assignmentsApi.acknowledge(id, { revision }),
    onSuccess: (saved) => {
      queryClient.setQueryData<Assignment[]>(key, (list) =>
        list?.map((a) => (a.id === saved.id ? saved : a)),
      );
    },
    onError: (error) => {
      if (isApiError(error) && error.code === 'STALE_REVISION') {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
}
