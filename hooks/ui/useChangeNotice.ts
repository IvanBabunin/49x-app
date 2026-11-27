import { useEffect, useRef, useState } from 'react';

import type { Assignment } from '@/types/models/assignment';

const changeKey = (a: Assignment) => `${a.id}:${a.pendingChange?.revision}`;

/**
 * The job whose dispatcher change arrived with the latest refetch. Changes already present on
 * the first load are shown by their badges, not announced. Clears once acknowledged.
 */
export function useChangeNotice(assignments: readonly Assignment[] | undefined) {
  const seen = useRef<Set<string> | null>(null);
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    if (!assignments) return;
    const pending = assignments.filter((a) => a.pendingChange);
    if (!seen.current) {
      seen.current = new Set(pending.map(changeKey));
      return;
    }
    const known = seen.current;
    const arrived = pending.find((a) => !known.has(changeKey(a)));
    pending.forEach((a) => known.add(changeKey(a)));
    if (arrived) setId(arrived.id);
  }, [assignments]);

  const assignment = assignments?.find((a) => a.id === id && a.pendingChange) ?? null;
  return { assignment, dismiss: () => setId(null) };
}
