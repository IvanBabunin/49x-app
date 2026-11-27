import { ENDPOINTS } from '@/helpers/api/endpoints';
import { canAdvance, canUndo, nextStatus, previousStatus } from '@/helpers/assignment/status';
import { toOperatorIso } from '@/helpers/format/assignment-time';
import type { AcknowledgeRequest, AssignmentStatusUpdate } from '@/types/models/assignment';

import { createDbStore, seed, snapshotOf, type KeyValueStore, type MockDb } from './db';
import { runScenario } from './scenarios';

export type MockRequest = { method: string; path: string; body?: unknown; token?: string };
export type MockResponse = { status: number; data?: unknown };

const ok = (data?: unknown): MockResponse => ({ status: 200, data });
const error = (status: number, code: string, message: string): MockResponse => ({
  status,
  data: { statusCode: status, code, message },
});

const randomToken = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

/** Emails are case-insensitive; phones ignore spaces, dashes and brackets. */
export function normalizeIdentifier(value: string) {
  const trimmed = value.trim();
  return trimmed.includes('@') ? trimmed.toLowerCase() : trimmed.replace(/[\s\-()]/g, '');
}

type Body = Record<string, unknown>;
const asBody = (body: unknown): Body =>
  typeof body === 'string' ? (JSON.parse(body) as Body) : ((body ?? {}) as Body);

/**
 * The fake backend. Every request goes through `handle`, which loads the persisted state,
 * applies the route and saves it back, so a restart sees exactly what a server would hold.
 */
export function createMockServer({ store, now }: { store: KeyValueStore; now: () => Date }) {
  const db = createDbStore(store, now);

  function authorised(state: MockDb, token?: string) {
    return !!token && state.sessions.some((s) => s.accessToken === token);
  }

  function handle({ method, path, body, token }: MockRequest): MockResponse {
    const state = db.load();
    const data = asBody(body);
    const route = `${method.toUpperCase()} ${path.split('?')[0]}`;

    // Demo controls stay reachable with "no signal" on, or it could never be turned off.
    if (route === `GET ${ENDPOINTS.DEV.OFFLINE}`) return ok({ offline: state.offline });
    if (route === `POST ${ENDPOINTS.DEV.OFFLINE}`) {
      state.offline = Boolean(data.enabled);
      db.save(state);
      return ok({ offline: state.offline });
    }
    if (state.offline) return { status: 0 };

    if (route === `POST ${ENDPOINTS.AUTH.LOGIN}`) {
      const identifier = normalizeIdentifier(String(data.identifier ?? ''));
      const known =
        identifier === state.driver.email.toLowerCase() ||
        identifier === normalizeIdentifier(state.driver.phone);
      // One code for an unknown account and a wrong password: no account enumeration.
      if (!known || data.password !== state.password) {
        return error(401, 'INVALID_CREDENTIALS', 'Wrong phone, email or password');
      }
      const session = { accessToken: randomToken('acc'), refreshToken: randomToken('ref') };
      state.sessions.push(session);
      db.save(state);
      return ok({ ...session, user: state.driver });
    }
    if (route === `POST ${ENDPOINTS.AUTH.REFRESH}`) {
      const session = state.sessions.find((s) => s.refreshToken === data.refreshToken);
      if (!session) return error(401, 'INVALID_REFRESH_TOKEN', 'Session expired');
      session.accessToken = randomToken('acc');
      db.save(state);
      return ok({ ...session });
    }
    if (route === `POST ${ENDPOINTS.AUTH.LOGOUT}`) {
      state.sessions = state.sessions.filter((s) => s.refreshToken !== data.refreshToken);
      db.save(state);
      return ok();
    }

    if (!authorised(state, token)) return error(401, 'UNAUTHORIZED', 'Not signed in');

    if (route === `GET ${ENDPOINTS.AUTH.ME}`) {
      return ok(state.driver);
    }
    if (route === `GET ${ENDPOINTS.ASSIGNMENTS.ROOT}`) return ok(state.assignments);

    if (route === `POST ${ENDPOINTS.DEV.DISPATCH_CHANGE}`) {
      const result = runScenario(state, now());
      db.save(state);
      return ok(result);
    }
    if (route === `POST ${ENDPOINTS.DEV.RESET}`) {
      db.save(seed(now(), state.sessions));
      return ok();
    }
    if (route === `POST ${ENDPOINTS.DEV.EMPTY}`) {
      state.assignments = [];
      db.save(state);
      return ok();
    }

    const match = /^(GET|POST) \/assignments\/([^/]+)(?:\/(status|acknowledge))?$/.exec(route);
    const assignment = match && state.assignments.find((a) => a.id === match[2]);
    if (!match) return error(404, 'NOT_FOUND', `No route ${route}`);
    if (!assignment) return error(404, 'NOT_FOUND', 'Assignment not found');
    const [, verb, , action] = match;

    if (verb === 'GET' && !action) return ok(assignment);

    if (verb === 'POST' && action === 'status') {
      const { status, from } = data as Partial<AssignmentStatusUpdate>;
      if (from !== assignment.status) {
        return error(409, 'STALE_STATUS', 'Status changed in the meantime');
      }
      const forward = status === nextStatus(assignment.status);
      const back = status === previousStatus(assignment.status);
      if (!status || (!forward && !back)) {
        return error(422, 'INVALID_TRANSITION', `Cannot go from ${from} to ${status}`);
      }
      const check = forward
        ? canAdvance(assignment, state.assignments)
        : canUndo(assignment, state.assignments);
      if (!check.ok) return error(409, check.reason, 'Transition not allowed');

      const at = toOperatorIso(now());
      assignment.status = status;
      assignment.statusHistory = forward
        ? [...assignment.statusHistory, { status, at }]
        : assignment.statusHistory.slice(0, -1);
      assignment.updatedAt = at;
      db.save(state);
      return ok(assignment);
    }

    if (verb === 'POST' && action === 'acknowledge') {
      const { revision } = data as Partial<AcknowledgeRequest>;
      if (!assignment.pendingChange) return ok(assignment);
      if (revision !== assignment.pendingChange.revision) {
        return error(409, 'STALE_REVISION', 'Dispatch changed this job again');
      }
      state.acknowledged[assignment.id] = snapshotOf(assignment);
      assignment.pendingChange = null;
      db.save(state);
      return ok(assignment);
    }

    return error(404, 'NOT_FOUND', `No route ${route}`);
  }

  return { handle };
}
