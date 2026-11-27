import {
  addDaysToKey,
  operatorDayKey,
  operatorIsoAt,
  toOperatorIso,
} from '@/helpers/format/assignment-time';
import type { Assignment, FieldChange, PendingChange } from '@/types/models/assignment';
import type { DemoScenario } from '@/types/models/demo';

import { snapshotOf, type MockDb } from './db';

export type ScenarioName = DemoScenario;

export type ScenarioResult = { scenario: ScenarioName; assignmentId: string };

const ORDER: readonly ScenarioName[] = ['time_moved', 'place_changed', 'added', 'cancelled'];

const MINUTE = 60_000;
const later = (time: string, minutes: number) =>
  toOperatorIso(new Date(Date.parse(time) + minutes * MINUTE));

/** Diff against what the driver last acknowledged; null when nothing differs any more. */
export function pendingChangeFor(
  db: MockDb,
  assignment: Assignment,
  now: Date,
): PendingChange | null {
  const changedAt = toOperatorIso(now);
  const acknowledged = db.acknowledged[assignment.id];
  if (!acknowledged) {
    return { revision: assignment.revision, changedAt, kind: 'added', changes: [] };
  }
  const current = snapshotOf(assignment);
  const changes: FieldChange[] = (Object.keys(current) as (keyof typeof current)[])
    .filter((field) => current[field] !== acknowledged[field])
    .map((field) => ({ field, from: acknowledged[field], to: current[field] }));
  if (changes.length === 0) return null;
  return {
    revision: assignment.revision,
    changedAt,
    kind: assignment.status === 'cancelled' ? 'cancelled' : 'updated',
    changes,
  };
}

/** The next job dispatch would plausibly touch: the earliest one not yet started. */
function target(db: MockDb, now: Date) {
  const upcoming = db.assignments
    .filter((a) => a.status === 'not_started')
    .sort((a, b) => Date.parse(a.start.time) - Date.parse(b.start.time));
  return upcoming.find((a) => Date.parse(a.start.time) >= now.getTime()) ?? upcoming[0];
}

function addJob(db: MockDb, now: Date): Assignment {
  const today = operatorDayKey(now);
  // A late-night job tonight, crossing midnight like real night shifts do.
  const tonight = (time: string, days = 0) => operatorIsoAt(addDaysToKey(today, days), time);
  const id = `asg-${db.nextId}`;
  db.nextId += 1;
  return {
    id,
    type: 'shuttle',
    client: 'Schiphol Ground Crew',
    bus: { plate: 'SKY-559', seats: 41 },
    start: { time: tonight('22:50'), place: 'Central Bus Station, Bay 2' },
    end: { time: tonight('00:20', 1), place: 'Schiphol Logistics Park, Gate C' },
    passengers: 31,
    itinerary: [
      { time: tonight('22:50'), stop: 'Central Bus Station' },
      { time: tonight('23:25'), stop: 'Sloterdijk Station' },
      { time: tonight('00:20', 1), stop: 'Schiphol Logistics Park' },
    ],
    status: 'not_started',
    statusHistory: [],
    revision: 1,
    pendingChange: null,
    updatedAt: toOperatorIso(now),
  };
}

/** Applies the next scripted dispatcher change; falls back to adding a job when nothing fits. */
export function runScenario(db: MockDb, now: Date): ScenarioResult {
  let scenario = ORDER[db.scenarioIndex % ORDER.length];
  db.scenarioIndex += 1;
  const job = target(db, now);
  if (!job) scenario = 'added';

  let assignment: Assignment;
  if (scenario === 'added') {
    assignment = addJob(db, now);
    db.assignments.push(assignment);
  } else {
    assignment = job!;
    if (scenario === 'time_moved') {
      assignment.start = { ...assignment.start, time: later(assignment.start.time, 30) };
      assignment.end = { ...assignment.end, time: later(assignment.end.time, 30) };
      assignment.itinerary = assignment.itinerary.map((s) => ({ ...s, time: later(s.time, 30) }));
    } else if (scenario === 'place_changed') {
      const place = assignment.start.place.includes('Bay 9')
        ? 'Central Bus Station, Bay 4'
        : 'Central Bus Station, Bay 9';
      assignment.start = { ...assignment.start, place };
    } else {
      assignment.status = 'cancelled';
    }
  }

  assignment.revision += scenario === 'added' ? 0 : 1;
  assignment.updatedAt = toOperatorIso(now);
  assignment.pendingChange = pendingChangeFor(db, assignment, now);
  return { scenario, assignmentId: assignment.id };
}
