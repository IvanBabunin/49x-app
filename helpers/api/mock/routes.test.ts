import { createMMKV } from 'react-native-mmkv';

import type { Assignment } from '@/types/models/assignment';

import { createMockServer, type MockRequest } from './routes';

// Wednesday 2 Dec 2026, 04:00 in Amsterdam: before the first job of the day.
let now = new Date('2026-12-02T03:00:00Z');
let store = createMMKV({ id: 'test' });

/** A fresh server on the same storage: what an app restart looks like to the mock. */
const restart = () => createMockServer({ store, now: () => now });

let server = restart();

const call = (req: MockRequest) => server.handle(req);
const data = <T>(req: MockRequest) => call(req).data as T;

function signIn() {
  return data<{ accessToken: string; refreshToken: string }>({
    method: 'post',
    path: '/auth/login',
    body: { identifier: 'driver@dispatch.test', password: 'driver123' },
  });
}

let token: string;
const list = () => data<Assignment[]>({ method: 'get', path: '/assignments', token });
const find = (id: string) => list().find((a) => a.id === id)!;
const setStatus = (id: string, from: string, status: string, stop?: number) =>
  call({ method: 'post', path: `/assignments/${id}/status`, body: { from, status, stop }, token });
const startJob = (id: string) => {
  setStatus(id, 'not_started', 'on_the_way');
  setStatus(id, 'on_the_way', 'arrived_at_pickup');
  setStatus(id, 'arrived_at_pickup', 'in_progress');
};

beforeEach(() => {
  now = new Date('2026-12-02T03:00:00Z');
  store = createMMKV({ id: `test-${Math.random()}` });
  server = restart();
  token = signIn().accessToken;
});

describe('auth', () => {
  it('accepts the email or the phone in any common format', () => {
    for (const identifier of ['DRIVER@dispatch.test', '+31 6 1234 5678', '+31-612-345-678']) {
      const res = call({
        method: 'post',
        path: '/auth/login',
        body: { identifier, password: 'driver123' },
      });
      expect(res.status).toBe(200);
    }
  });

  it('answers the same code for a wrong password and an unknown account', () => {
    for (const identifier of ['driver@dispatch.test', 'nobody@dispatch.test']) {
      const res = call({
        method: 'post',
        path: '/auth/login',
        body: { identifier, password: 'nope' },
      });
      expect(res).toMatchObject({ status: 401, data: { code: 'INVALID_CREDENTIALS' } });
    }
  });

  it('rejects data requests without a valid token', () => {
    expect(call({ method: 'get', path: '/assignments' }).status).toBe(401);
    expect(call({ method: 'get', path: '/assignments', token: 'forged' }).status).toBe(401);
  });

  it('refreshes the access token and revokes the session on logout', () => {
    const { refreshToken } = signIn();
    expect(call({ method: 'post', path: '/auth/refresh', body: { refreshToken } }).status).toBe(
      200,
    );
    call({ method: 'post', path: '/auth/logout', body: { refreshToken } });
    expect(call({ method: 'post', path: '/auth/refresh', body: { refreshToken } }).status).toBe(
      401,
    );
  });
});

describe('seed', () => {
  it('rebases fixture dates so the anchor day is today', () => {
    now = new Date('2027-01-15T09:00:00Z');
    server = restart();
    expect(find('asg-1042').start.time).toBe('2027-01-15T05:20:00+01:00');
    expect(find('asg-1045').end.time).toBe('2027-01-16T00:55:00+01:00');
  });

  it('keeps statuses within a day and re-seeds on the next operator day', () => {
    setStatus('asg-1042', 'not_started', 'on_the_way');
    server = restart();
    expect(find('asg-1042').status).toBe('on_the_way');

    now = new Date('2026-12-03T03:00:00Z');
    server = restart();
    expect(find('asg-1042').status).toBe('not_started');
    expect(find('asg-1042').start.time).toBe('2026-12-03T05:20:00+01:00');
    // Sessions survive a re-seed: the driver is not signed out at midnight.
    expect(call({ method: 'get', path: '/assignments', token }).status).toBe(200);
  });
});

describe('status', () => {
  it('advances one step, records history and survives a restart', () => {
    expect(setStatus('asg-1042', 'not_started', 'on_the_way').status).toBe(200);
    server = restart();
    const job = find('asg-1042');
    expect(job.status).toBe('on_the_way');
    expect(job.statusHistory).toEqual([{ status: 'on_the_way', at: '2026-12-02T04:00:00+01:00' }]);
  });

  it('rejects skipping a step', () => {
    expect(setStatus('asg-1042', 'not_started', 'in_progress').data).toMatchObject({
      code: 'INVALID_TRANSITION',
    });
  });

  it('rejects a stale from-status', () => {
    expect(setStatus('asg-1042', 'on_the_way', 'arrived_at_pickup').data).toMatchObject({
      code: 'STALE_STATUS',
    });
  });

  it('blocks starting a second job while one is active', () => {
    setStatus('asg-1042', 'not_started', 'on_the_way');
    expect(setStatus('asg-1043', 'not_started', 'on_the_way')).toMatchObject({
      status: 409,
      data: { code: 'ANOTHER_ASSIGNMENT_ACTIVE' },
    });
  });

  it('undoes one step and drops the undone history entry', () => {
    setStatus('asg-1042', 'not_started', 'on_the_way');
    expect(setStatus('asg-1042', 'on_the_way', 'not_started').status).toBe(200);
    expect(find('asg-1042')).toMatchObject({ status: 'not_started', statusHistory: [] });
  });

  it('takes one step per middle stop before Complete', () => {
    startJob('asg-1042'); // Central Bus Station → Market Square → Northfield Plant
    expect(setStatus('asg-1042', 'in_progress', 'completed').data).toMatchObject({
      code: 'INVALID_TRANSITION',
    });
    expect(setStatus('asg-1042', 'in_progress', 'in_progress', 1).status).toBe(200);
    expect(find('asg-1042').statusHistory.at(-1)).toEqual({
      status: 'in_progress',
      at: '2026-12-02T04:00:00+01:00',
      stop: 1,
    });
    expect(setStatus('asg-1042', 'in_progress', 'completed').status).toBe(200);
  });

  it('undoes a stop arrival, then the completion back to the last stop', () => {
    startJob('asg-1042');
    setStatus('asg-1042', 'in_progress', 'in_progress', 1);
    setStatus('asg-1042', 'in_progress', 'completed');
    expect(setStatus('asg-1042', 'completed', 'in_progress', 1).status).toBe(200);
    expect(setStatus('asg-1042', 'in_progress', 'in_progress').status).toBe(200);
    expect(find('asg-1042').statusHistory.map((e) => e.stop ?? e.status)).toEqual([
      'on_the_way',
      'arrived_at_pickup',
      'in_progress',
    ]);
  });

  it('refuses to reopen a completed job while another one is active', () => {
    startJob('asg-1042');
    setStatus('asg-1042', 'in_progress', 'in_progress', 1);
    setStatus('asg-1042', 'in_progress', 'completed');
    setStatus('asg-1043', 'not_started', 'on_the_way');
    expect(setStatus('asg-1042', 'completed', 'in_progress', 1).data).toMatchObject({
      code: 'ANOTHER_ASSIGNMENT_ACTIVE',
    });
  });

  it('answers 404 for an unknown assignment', () => {
    expect(call({ method: 'get', path: '/assignments/asg-0', token }).status).toBe(404);
  });
});

describe('dispatcher changes', () => {
  const dispatch = () =>
    data<{ scenario: string; assignmentId: string }>({
      method: 'post',
      path: '/dev/dispatch-change',
      token,
    });
  const acknowledge = (id: string, revision: number) =>
    call({ method: 'post', path: `/assignments/${id}/acknowledge`, body: { revision }, token });

  it('moves the next job and lists the changed fields', () => {
    expect(dispatch()).toEqual({ scenario: 'time_moved', assignmentId: 'asg-1042' });
    const change = find('asg-1042').pendingChange!;
    expect(change.kind).toBe('updated');
    expect(change.changes).toEqual(
      expect.arrayContaining([
        {
          field: 'start.time',
          from: '2026-12-02T05:20:00+01:00',
          to: '2026-12-02T05:50:00+01:00',
        },
      ]),
    );
  });

  it('acknowledges a change and keeps it acknowledged after a restart', () => {
    dispatch();
    const { revision } = find('asg-1042').pendingChange!;
    expect(acknowledge('asg-1042', revision).status).toBe(200);
    server = restart();
    expect(find('asg-1042').pendingChange).toBeNull();
  });

  it('rejects an acknowledgement of an older revision', () => {
    dispatch();
    const first = find('asg-1042').pendingChange!.revision;
    dispatch(); // place change on the same job
    expect(acknowledge('asg-1042', first).data).toMatchObject({ code: 'STALE_REVISION' });
    expect(find('asg-1042').pendingChange!.changes.map((c) => c.field)).toEqual(
      expect.arrayContaining(['start.time', 'start.place']),
    );
  });

  it('does not count the driver’s own status updates as a dispatcher change', () => {
    dispatch();
    const { revision } = find('asg-1042').pendingChange!;
    acknowledge('asg-1042', revision);
    setStatus('asg-1042', 'not_started', 'on_the_way');
    expect(find('asg-1042').pendingChange).toBeNull();
    expect(find('asg-1042').revision).toBe(revision);
  });

  it('adds a late-night job and then cancels the next one', () => {
    dispatch();
    dispatch();
    const added = dispatch();
    expect(added.scenario).toBe('added');
    expect(find(added.assignmentId)).toMatchObject({
      start: { time: '2026-12-02T22:50:00+01:00' },
      end: { time: '2026-12-03T00:20:00+01:00' },
      pendingChange: { kind: 'added', changes: [] },
    });
    const cancelled = dispatch();
    expect(find(cancelled.assignmentId)).toMatchObject({
      status: 'cancelled',
      pendingChange: { kind: 'cancelled' },
    });
  });

  it('falls back to adding a job when nothing is left to change', () => {
    call({ method: 'post', path: '/dev/empty', token });
    expect(dispatch().scenario).toBe('added');
  });
});

describe('demo controls', () => {
  it('resets to the fixture state', () => {
    setStatus('asg-1042', 'not_started', 'on_the_way');
    call({ method: 'post', path: '/dev/reset', token });
    expect(find('asg-1042').status).toBe('not_started');
  });

  it('empties the schedule', () => {
    call({ method: 'post', path: '/dev/empty', token });
    expect(list()).toEqual([]);
  });

  it('fails every request with no signal until turned off', () => {
    call({ method: 'post', path: '/dev/offline', body: { enabled: true } });
    expect(call({ method: 'get', path: '/assignments', token }).status).toBe(0);
    call({ method: 'post', path: '/dev/offline', body: { enabled: false } });
    expect(call({ method: 'get', path: '/assignments', token }).status).toBe(200);
  });
});
