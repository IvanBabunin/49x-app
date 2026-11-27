import type { Assignment, AssignmentStatus } from '@/types/models/assignment';

/** The driver's path. `cancelled` is outside it: only dispatch sets it. */
export const STATUS_FLOW: readonly AssignmentStatus[] = [
  'not_started',
  'on_the_way',
  'arrived_at_pickup',
  'in_progress',
  'completed',
];

const ACTIVE: readonly AssignmentStatus[] = ['on_the_way', 'arrived_at_pickup', 'in_progress'];

export const isActive = (status: AssignmentStatus) => ACTIVE.includes(status);

export function nextStatus(status: AssignmentStatus): AssignmentStatus | null {
  const index = STATUS_FLOW.indexOf(status);
  return index >= 0 ? (STATUS_FLOW[index + 1] ?? null) : null;
}

export function previousStatus(status: AssignmentStatus): AssignmentStatus | null {
  const index = STATUS_FLOW.indexOf(status);
  return index > 0 ? STATUS_FLOW[index - 1] : null;
}

export type TransitionBlock =
  'TERMINAL' | 'NOTHING_TO_UNDO' | 'ANOTHER_ASSIGNMENT_ACTIVE' | 'CHANGE_NOT_ACKNOWLEDGED';

export type TransitionCheck =
  { ok: true } | { ok: false; reason: TransitionBlock; blockingId?: string };

// One driver, one bus: at most one job between "on the way" and "in progress".
function otherActive(assignment: Assignment, all: readonly Assignment[]) {
  return all.find((other) => other.id !== assignment.id && isActive(other.status));
}

/**
 * Shared by the UI and the mock server, so the app never offers a step the server rejects.
 */
export function canAdvance(assignment: Assignment, all: readonly Assignment[]): TransitionCheck {
  const target = nextStatus(assignment.status);
  if (!target) return { ok: false, reason: 'TERMINAL' };
  if (assignment.status === 'not_started') {
    // The driver must see a changed time or place before setting off.
    if (assignment.pendingChange) return { ok: false, reason: 'CHANGE_NOT_ACKNOWLEDGED' };
    const blocking = otherActive(assignment, all);
    if (blocking)
      return { ok: false, reason: 'ANOTHER_ASSIGNMENT_ACTIVE', blockingId: blocking.id };
  }
  return { ok: true };
}

export function canUndo(assignment: Assignment, all: readonly Assignment[]): TransitionCheck {
  const target = previousStatus(assignment.status);
  if (!target) return { ok: false, reason: 'NOTHING_TO_UNDO' };
  if (isActive(target) && !isActive(assignment.status)) {
    const blocking = otherActive(assignment, all);
    if (blocking)
      return { ok: false, reason: 'ANOTHER_ASSIGNMENT_ACTIVE', blockingId: blocking.id };
  }
  return { ok: true };
}
