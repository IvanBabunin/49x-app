import type { AssignmentStatus, ItineraryStop } from '@/types/models/assignment';

/**
 * `upcoming` hollow grey · `current` ringed green (where the bus is heading) · `reached`
 * filled green · `cancelled` hollow red.
 */
export type StopState = 'upcoming' | 'current' | 'reached' | 'cancelled';

export type StopProgress = {
  states: StopState[];
  /** Index of the stop the green line reaches; -1 when the line is all grey. */
  filledTo: number;
  /** In progress: stops whose time is behind `now`. */
  passed: boolean[];
};

/** The stop strip's fill for a status. Shared by the horizontal strip and the itinerary. */
export function stopProgress(
  stops: readonly ItineraryStop[],
  status: AssignmentStatus,
  now: Date,
): StopProgress {
  const last = stops.length - 1;
  const fill = (filledTo: number, current: number | null): StopProgress => ({
    states: stops.map((_, i) =>
      i === current ? 'current' : i <= filledTo ? 'reached' : 'upcoming',
    ),
    filledTo,
    passed: stops.map(() => false),
  });

  switch (status) {
    case 'cancelled':
      return { states: stops.map(() => 'cancelled'), filledTo: -1, passed: stops.map(() => false) };
    case 'completed':
      return { ...fill(last, null), passed: stops.map(() => true) };
    case 'on_the_way':
      return fill(-1, 0);
    case 'arrived_at_pickup':
      return fill(0, null);
    case 'in_progress': {
      // The last stop is the drop-off: reached only when the driver completes the job.
      const behind = stops.map((stop, i) => i < last && Date.parse(stop.time) < now.getTime());
      const lastPassed = Math.max(0, behind.lastIndexOf(true));
      return { ...fill(lastPassed, Math.min(lastPassed + 1, last)), passed: behind };
    }
    default:
      return fill(-1, null);
  }
}
