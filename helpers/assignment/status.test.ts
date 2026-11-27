import type { PendingChange } from '@/types/models/assignment';

import { canAdvance, canUndo, isActive, nextStatus, previousStatus } from './status';
import { makeAssignment } from './test-utils';

const change: PendingChange = {
  revision: 2,
  changedAt: '2026-12-02T04:00:00+01:00',
  kind: 'updated',
  changes: [{ field: 'start.time', from: '05:20', to: '05:50' }],
};

describe('status flow', () => {
  it('moves forward one step at a time and stops at completed', () => {
    expect(nextStatus('not_started')).toBe('on_the_way');
    expect(nextStatus('on_the_way')).toBe('arrived_at_pickup');
    expect(nextStatus('arrived_at_pickup')).toBe('in_progress');
    expect(nextStatus('in_progress')).toBe('completed');
    expect(nextStatus('completed')).toBeNull();
    expect(nextStatus('cancelled')).toBeNull();
  });

  it('steps back one status, never out of not_started or cancelled', () => {
    expect(previousStatus('completed')).toBe('in_progress');
    expect(previousStatus('on_the_way')).toBe('not_started');
    expect(previousStatus('not_started')).toBeNull();
    expect(previousStatus('cancelled')).toBeNull();
  });

  it('treats on_the_way to in_progress as active', () => {
    expect(isActive('on_the_way')).toBe(true);
    expect(isActive('in_progress')).toBe(true);
    expect(isActive('not_started')).toBe(false);
    expect(isActive('completed')).toBe(false);
  });
});

describe('canAdvance', () => {
  it('allows the next step of a not-started job when nothing else is active', () => {
    const a = makeAssignment();
    expect(canAdvance(a, [a])).toEqual({ ok: true });
  });

  it('rejects terminal jobs', () => {
    for (const status of ['completed', 'cancelled'] as const) {
      const a = makeAssignment({ status });
      expect(canAdvance(a, [a])).toEqual({ ok: false, reason: 'TERMINAL' });
    }
  });

  it('blocks starting a second job and names the active one', () => {
    const active = makeAssignment({ id: 'asg-1040', status: 'on_the_way' });
    const next = makeAssignment({ id: 'asg-1041' });
    expect(canAdvance(next, [active, next])).toEqual({
      ok: false,
      reason: 'ANOTHER_ASSIGNMENT_ACTIVE',
      blockingId: 'asg-1040',
    });
  });

  it('lets the active job itself keep moving', () => {
    const active = makeAssignment({ status: 'arrived_at_pickup' });
    expect(canAdvance(active, [active])).toEqual({ ok: true });
  });

  it('requires a pending change to be acknowledged before starting', () => {
    const a = makeAssignment({ pendingChange: change });
    expect(canAdvance(a, [a])).toEqual({ ok: false, reason: 'CHANGE_NOT_ACKNOWLEDGED' });
  });

  it('does not block an active job that has a pending change', () => {
    const a = makeAssignment({ status: 'in_progress', pendingChange: change });
    expect(canAdvance(a, [a])).toEqual({ ok: true });
  });
});

describe('canUndo', () => {
  it('allows reverting the last step', () => {
    const a = makeAssignment({ status: 'on_the_way' });
    expect(canUndo(a, [a])).toEqual({ ok: true });
  });

  it('has nothing to undo on not_started or cancelled', () => {
    for (const status of ['not_started', 'cancelled'] as const) {
      const a = makeAssignment({ status });
      expect(canUndo(a, [a])).toEqual({ ok: false, reason: 'NOTHING_TO_UNDO' });
    }
  });

  it('refuses to reopen a completed job while another job is active', () => {
    const done = makeAssignment({ id: 'asg-a', status: 'completed' });
    const started = makeAssignment({ id: 'asg-b', status: 'on_the_way' });
    expect(canUndo(done, [done, started])).toEqual({
      ok: false,
      reason: 'ANOTHER_ASSIGNMENT_ACTIVE',
      blockingId: 'asg-b',
    });
  });
});
