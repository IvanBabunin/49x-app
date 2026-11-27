import type { Assignment } from '@/types/models/assignment';

/** A valid assignment for tests; override only what the test is about. */
export function makeAssignment(overrides: Partial<Assignment> = {}): Assignment {
  return {
    id: 'asg-1',
    type: 'shuttle',
    client: 'Northfield Manufacturing',
    bus: { plate: 'ABC-123', seats: 49 },
    start: { time: '2026-12-02T05:20:00+01:00', place: 'Central Bus Station, Bay 4' },
    end: { time: '2026-12-02T06:10:00+01:00', place: 'Northfield Plant, Gate 2' },
    passengers: 42,
    itinerary: [
      { time: '2026-12-02T05:20:00+01:00', stop: 'Central Bus Station' },
      { time: '2026-12-02T06:10:00+01:00', stop: 'Northfield Plant' },
    ],
    status: 'not_started',
    statusHistory: [],
    revision: 1,
    pendingChange: null,
    updatedAt: '2026-12-01T18:00:00+01:00',
    ...overrides,
  };
}
