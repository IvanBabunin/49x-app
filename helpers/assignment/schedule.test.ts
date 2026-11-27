import type { PendingChange } from '@/types/models/assignment';

import { buildSchedule } from './schedule';
import { makeAssignment } from './test-utils';

// 2 Dec 2026, 14:00 in Amsterdam.
const NOW = new Date('2026-12-02T13:00:00Z');

const at = (day: string, time: string) => `2026-12-${day}T${time}:00+01:00`;
const job = (id: string, day: string, start: string, end = start, extra = {}) =>
  makeAssignment({
    id,
    start: { time: at(day, start), place: 'A' },
    end: { time: at(day, end), place: 'B' },
    ...extra,
  });

const cancelled: PendingChange = {
  revision: 2,
  changedAt: at('01', '12:00'),
  kind: 'cancelled',
  changes: [{ field: 'status', from: 'not_started', to: 'cancelled' }],
};

describe('buildSchedule', () => {
  it('groups by start day in day order, each sorted by start time', () => {
    const s = buildSchedule(
      [job('c', '03', '09:00'), job('b', '02', '15:40'), job('a', '02', '05:20')],
      NOW,
    );
    expect(s.days.map((d) => [d.dayKey, d.assignments.map((a) => a.id)])).toEqual([
      ['2026-12-02', ['a', 'b']],
      ['2026-12-03', ['c']],
    ]);
  });

  it('groups a job that crosses midnight under its start day', () => {
    const s = buildSchedule([job('night', '02', '23:40', '23:59')], NOW);
    expect(s.days[0].dayKey).toBe('2026-12-02');
  });

  it('always has a Today group, empty when nothing is scheduled today', () => {
    const s = buildSchedule([job('t', '03', '05:20')], NOW);
    expect(s.days.map((d) => [d.dayKey, d.assignments.length])).toEqual([
      ['2026-12-02', 0],
      ['2026-12-03', 1],
    ]);
    expect(s.nextUp?.id).toBe('t');
  });

  it('drops finished jobs from earlier days', () => {
    const s = buildSchedule([job('old', '01', '05:20', '06:10', { status: 'completed' })], NOW);
    expect(s.attention).toEqual([]);
    expect(s.days.flatMap((d) => d.assignments)).toEqual([]);
  });

  it('keeps earlier jobs that still need the driver in Needs attention', () => {
    const s = buildSchedule(
      [
        job('running', '01', '23:40', '23:59', { status: 'in_progress' }),
        job('missed', '01', '19:00'),
        job('acked-cancel', '01', '18:00', '18:30', { status: 'cancelled' }),
        job('cancel', '01', '17:00', '17:30', { status: 'cancelled', pendingChange: cancelled }),
      ],
      NOW,
    );
    expect(s.attention.map((a) => a.id)).toEqual(['cancel', 'missed', 'running']);
  });

  it('is empty for no assignments', () => {
    const s = buildSchedule([], NOW);
    expect(s.attention).toEqual([]);
    expect(s.days).toEqual([{ dayKey: '2026-12-02', assignments: [] }]);
    expect(s.nextUp).toBeNull();
  });

  it('picks the active job as next up over an earlier not-started one', () => {
    const s = buildSchedule(
      [
        job('early', '02', '05:20'),
        job('active', '02', '07:30', '08:00', { status: 'on_the_way' }),
      ],
      NOW,
    );
    expect(s.nextUp?.id).toBe('active');
  });

  it('picks the earliest not-started job, skipping finished and cancelled ones', () => {
    const s = buildSchedule(
      [
        job('done', '02', '05:20', '06:10', { status: 'completed' }),
        job('gone', '02', '06:00', '06:30', { status: 'cancelled' }),
        job('later', '02', '15:40'),
        job('next', '02', '07:30'),
      ],
      NOW,
    );
    expect(s.nextUp?.id).toBe('next');
  });
});
