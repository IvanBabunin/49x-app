import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignmentsApi } from '@/api/assignments';
import { queryKeys } from '@/helpers/api/query-keys';
import type { Assignment, AssignmentStatus } from '@/types/models/assignment';

type Variables = { assignment: Assignment; status: AssignmentStatus };

const replace = (list: Assignment[] | undefined, next: Assignment) =>
  list?.map((a) => (a.id === next.id ? next : a));

/**
 * Moves an assignment one step forward or back (Undo). Optimistic: the button reacts at once,
 * and a failure (no signal, rule broken) puts the previous status back.
 */
export function useSetStatus() {
  const queryClient = useQueryClient();
  const key = queryKeys.assignments.list();

  return useMutation({
    mutationFn: ({ assignment, status }: Variables) =>
      assignmentsApi.setStatus(assignment.id, { from: assignment.status, status }),
    onMutate: async ({ assignment, status }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Assignment[]>(key);
      queryClient.setQueryData<Assignment[]>(key, (list) =>
        replace(list, { ...assignment, status }),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData<Assignment[]>(key, (list) => replace(list, saved));
    },
  });
}
