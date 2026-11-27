import { isActive } from '@/helpers/assignment/status';
import { operatorDayKey } from '@/helpers/format/assignment-time';
import type { Assignment } from '@/types/models/assignment';

export type ScheduleDay = { dayKey: string; assignments: Assignment[] };

export type Schedule = {
  /** Earlier days' jobs the driver still has to finish or acknowledge. */
  attention: Assignment[];
  /** Today (always present, possibly empty) and later days, in order. */
  days: ScheduleDay[];
  nextUp: Assignment | null;
};

const byStart = (a: Assignment, b: Assignment) =>
  Date.parse(a.start.time) - Date.parse(b.start.time);

const needsDriver = (a: Assignment) =>
  a.pendingChange !== null || (a.status !== 'completed' && a.status !== 'cancelled');

export function buildSchedule(assignments: readonly Assignment[], now: Date): Schedule {
  const today = operatorDayKey(now);
  const sorted = [...assignments].sort(byStart);

  const attention: Assignment[] = [];
  const days = new Map<string, Assignment[]>([[today, []]]);
  for (const assignment of sorted) {
    const day = operatorDayKey(assignment.start.time);
    if (day < today) {
      if (needsDriver(assignment)) attention.push(assignment);
    } else {
      days.set(day, [...(days.get(day) ?? []), assignment]);
    }
  }

  const nextUp =
    sorted.find((a) => isActive(a.status)) ??
    sorted.find((a) => a.status === 'not_started') ??
    null;

  return {
    attention,
    days: [...days.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dayKey, items]) => ({ dayKey, assignments: items })),
    nextUp,
  };
}
