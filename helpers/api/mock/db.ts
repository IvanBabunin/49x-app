import { z } from 'zod';

import {
  addOperatorDays,
  dayKeyDiff,
  formatClock,
  operatorDayKey,
} from '@/helpers/format/assignment-time';
import type { Assignment, ChangeField } from '@/types/models/assignment';
import type { Driver } from '@/types/models/driver';

import fixtures from './fixtures.json';

/** Where the mock server keeps its state: MMKV in the app, an in-memory MMKV in tests. */
export type KeyValueStore = {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
};

/** The dispatcher-owned values the driver last acknowledged, per assignment. */
export type Snapshot = Record<ChangeField, string | number | null>;

export type MockDb = {
  version: 1;
  /** Operator day the dates were rebased to; a new day re-seeds. */
  seedDay: string;
  driver: Driver;
  password: string;
  assignments: Assignment[];
  acknowledged: Record<string, Snapshot>;
  sessions: { accessToken: string; refreshToken: string }[];
  offline: boolean;
  scenarioIndex: number;
  nextId: number;
};

// Bump when MockDb or the fixture shape changes: an old document is then re-seeded.
const DB_KEY = 'mock-db.v1';

const iso = z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid date');
const status = z.enum([
  'not_started',
  'on_the_way',
  'arrived_at_pickup',
  'in_progress',
  'completed',
  'cancelled',
]);
const value = z.union([z.string(), z.number(), z.null()]);

// The seed is the only input the mock does not produce itself, so it is the boundary we validate.
const fixtureSchema = z.object({
  anchorDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  driver: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    dispatchPhone: z.string(),
  }),
  password: z.string(),
  assignments: z.array(
    z.object({
      id: z.string(),
      type: z.enum(['shuttle', 'transfer']),
      client: z.string(),
      bus: z.object({ plate: z.string(), seats: z.number().int().positive() }),
      start: z.object({ time: iso, place: z.string() }),
      end: z.object({ time: iso, place: z.string() }),
      passengers: z.number().int().nonnegative(),
      itinerary: z.array(z.object({ time: iso, stop: z.string() })),
      status,
      statusHistory: z.array(z.object({ status, at: iso, stop: z.number().int().optional() })),
      revision: z.number().int().positive(),
      pendingChange: z
        .object({
          revision: z.number().int().positive(),
          changedAt: iso,
          kind: z.enum(['updated', 'added', 'cancelled']),
          changes: z.array(
            z.object({
              field: z.enum([
                'start.time',
                'start.place',
                'end.time',
                'end.place',
                'bus.plate',
                'client',
                'passengers',
                'itinerary',
                'status',
              ]),
              from: value,
              to: value,
            }),
          ),
        })
        .nullable(),
      updatedAt: iso,
    }),
  ),
});

export function itinerarySummary(assignment: Assignment) {
  return assignment.itinerary.map((s) => `${formatClock(s.time)} ${s.stop}`).join(' · ');
}

export function snapshotOf(assignment: Assignment): Snapshot {
  return {
    'start.time': assignment.start.time,
    'start.place': assignment.start.place,
    'end.time': assignment.end.time,
    'end.place': assignment.end.place,
    'bus.plate': assignment.bus.plate,
    client: assignment.client,
    passengers: assignment.passengers,
    itinerary: itinerarySummary(assignment),
    status: assignment.status === 'cancelled' ? 'cancelled' : 'scheduled',
  };
}

function rebase(assignment: Assignment, days: number): Assignment {
  const shift = (time: string) => addOperatorDays(time, days);
  return {
    ...assignment,
    start: { ...assignment.start, time: shift(assignment.start.time) },
    end: { ...assignment.end, time: shift(assignment.end.time) },
    itinerary: assignment.itinerary.map((s) => ({ ...s, time: shift(s.time) })),
    statusHistory: assignment.statusHistory.map((e) => ({ ...e, at: shift(e.at) })),
    pendingChange: assignment.pendingChange && {
      ...assignment.pendingChange,
      changedAt: shift(assignment.pendingChange.changedAt),
    },
    updatedAt: shift(assignment.updatedAt),
  };
}

/** Fixture dates moved so the fixture's anchor day is today in the operator zone. */
export function seed(now: Date, sessions: MockDb['sessions'] = []): MockDb {
  const data = fixtureSchema.parse(fixtures);
  const today = operatorDayKey(now);
  const days = dayKeyDiff(data.anchorDay, today);
  const assignments = data.assignments.map((a) => rebase(a, days));

  const acknowledged: Record<string, Snapshot> = {};
  for (const assignment of assignments) {
    const snapshot = snapshotOf(assignment);
    // A fixture that ships with a pending change was acknowledged before that change.
    for (const change of assignment.pendingChange?.changes ?? []) {
      snapshot[change.field] = change.from;
    }
    acknowledged[assignment.id] = snapshot;
  }

  return {
    version: 1,
    seedDay: today,
    driver: data.driver,
    password: data.password,
    assignments,
    acknowledged,
    sessions,
    offline: false,
    scenarioIndex: 0,
    nextId: 2001,
  };
}

export function createDbStore(store: KeyValueStore, now: () => Date) {
  const read = (): MockDb | null => {
    const raw = store.getString(DB_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as MockDb;
    } catch {
      return null;
    }
  };
  const write = (db: MockDb) => store.set(DB_KEY, JSON.stringify(db));

  return {
    /** Current state; a new operator day re-seeds (sessions survive, so nobody is signed out). */
    load(): MockDb {
      const db = read();
      if (db && db.version === 1 && db.seedDay === operatorDayKey(now())) return db;
      const fresh = seed(now(), db?.sessions ?? []);
      write(fresh);
      return fresh;
    },
    save: write,
  };
}
