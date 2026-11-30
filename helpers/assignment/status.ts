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

/**
 * One tap of the driver: a status, or, while in progress, the arrival at a middle stop
 * (`stop` is its index in the itinerary). The pickup is reached by "Start job" and the
 * drop-off by "Complete", so `stop` is never the first or the last index.
 */
export type Step = { status: AssignmentStatus; stop?: number };

export const sameStep = (a: Step, b: Step) =>
  a.status === b.status && (a.stop ?? 0) === (b.stop ?? 0);

/** While in progress: the index of the last stop reached (0 is the pickup). */
export function reachedStop(assignment: Assignment): number {
  return assignment.statusHistory.findLast((event) => event.status === 'in_progress')?.stop ?? 0;
}

export function currentStep(assignment: Assignment): Step {
  const stop = assignment.status === 'in_progress' ? reachedStop(assignment) : 0;
  return stop > 0 ? { status: assignment.status, stop } : { status: assignment.status };
}

/** In progress, each middle stop is its own step before "Complete". */
export function nextStep(assignment: Assignment): Step | null {
  if (assignment.status === 'in_progress') {
    const stop = reachedStop(assignment) + 1;
    return stop < assignment.itinerary.length - 1
      ? { status: 'in_progress', stop }
      : { status: 'completed' };
  }
  const status = nextStatus(assignment.status);
  return status ? { status } : null;
}

export function previousStep(assignment: Assignment): Step | null {
  const reached = reachedStop(assignment);
  if (assignment.status === 'in_progress' && reached > 0) {
    return reached > 1 ? { status: 'in_progress', stop: reached - 1 } : { status: 'in_progress' };
  }
  if (assignment.status === 'completed' && reached > 0) {
    return { status: 'in_progress', stop: reached };
  }
  const status = previousStatus(assignment.status);
  return status ? { status } : null;
}

/**
 * The assignment after one step forward (a new history event) or back (the last event
 * removed); null when `to` is neither. Shared by the mock server and the optimistic update.
 */
export function applyStep(assignment: Assignment, to: Step, at: string): Assignment | null {
  const next = nextStep(assignment);
  if (next && sameStep(to, next)) {
    const event = to.stop ? { status: to.status, at, stop: to.stop } : { status: to.status, at };
    return {
      ...assignment,
      status: to.status,
      statusHistory: [...assignment.statusHistory, event],
    };
  }
  const previous = previousStep(assignment);
  if (previous && sameStep(to, previous)) {
    return {
      ...assignment,
      status: to.status,
      statusHistory: assignment.statusHistory.slice(0, -1),
    };
  }
  return null;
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
