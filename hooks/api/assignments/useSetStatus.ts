import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignmentsApi } from '@/api/assignments';
import { queryKeys } from '@/helpers/api/query-keys';
import { applyStep, type Step } from '@/helpers/assignment/status';
import { toOperatorIso } from '@/helpers/format/assignment-time';
import type { Assignment } from '@/types/models/assignment';

type Variables = Step & { assignment: Assignment };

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
    mutationFn: ({ assignment, status, stop }: Variables) =>
      assignmentsApi.setStatus(assignment.id, {
        from: assignment.status,
        status,
        ...(stop ? { stop } : {}),
      }),
    onMutate: async ({ assignment, status, stop }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Assignment[]>(key);
      const optimistic = applyStep(assignment, { status, stop }, toOperatorIso(new Date()));
      queryClient.setQueryData<Assignment[]>(key, (list) =>
        replace(list, optimistic ?? { ...assignment, status }),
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
