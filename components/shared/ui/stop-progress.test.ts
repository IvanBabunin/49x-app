import type { ItineraryStop } from '@/types/models/assignment';

import { stopProgress } from './stop-progress';

const STOPS: ItineraryStop[] = [
  { time: '2026-12-02T09:00:00+01:00', stop: 'Cruise Terminal' },
  { time: '2026-12-02T10:00:00+01:00', stop: 'Zaanse Schans' },
  { time: '2026-12-02T12:00:00+01:00', stop: 'Edam' },
  { time: '2026-12-02T17:30:00+01:00', stop: 'Cruise Terminal' },
];

describe('stopProgress in progress', () => {
  it('right after Start job: the pickup is reached and the next stop is current', () => {
    const p = stopProgress(STOPS, 'in_progress');

    expect(p.states).toEqual(['reached', 'current', 'upcoming', 'upcoming']);
    expect(p.filledTo).toBe(0);
    expect(p.passed).toEqual([true, false, false, false]);
  });

  it('moves one stop per reported arrival, whatever the clock says', () => {
    const p = stopProgress(STOPS, 'in_progress', 1);

    expect(p.states).toEqual(['reached', 'reached', 'current', 'upcoming']);
    expect(p.filledTo).toBe(1);
    expect(p.passed).toEqual([true, true, false, false]);
  });

  it('after the last middle stop: the drop-off is current, reached only by Complete', () => {
    const p = stopProgress(STOPS, 'in_progress', 2);

    expect(p.states).toEqual(['reached', 'reached', 'reached', 'current']);
    expect(p.passed[3]).toBe(false);
  });

  it('a route shortened by dispatch never reaches past its drop-off', () => {
    const p = stopProgress(STOPS.slice(0, 2), 'in_progress', 2);

    expect(p.states).toEqual(['reached', 'current']);
    expect(p.filledTo).toBe(0);
  });
});
