import { useQuery } from '@tanstack/react-query';

import { assignmentsApi } from '@/api/assignments';
import { queryKeys } from '@/helpers/api/query-keys';
import type { Assignment } from '@/types/models/assignment';

/** The driver's whole schedule: the one cache every screen reads from. */
export function useAssignments() {
  return useQuery({
    queryKey: queryKeys.assignments.list(),
    queryFn: assignmentsApi.list,
  });
}

/** One assignment from the schedule cache, so list and details never disagree. */
export function useAssignment(id: string) {
  return useQuery({
    queryKey: queryKeys.assignments.list(),
    queryFn: assignmentsApi.list,
    select: (list: Assignment[]) => list.find((a) => a.id === id) ?? null,
  });
}
