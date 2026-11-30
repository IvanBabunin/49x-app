export type AssignmentStatus =
  | 'not_started'
  | 'on_the_way'
  | 'arrived_at_pickup'
  | 'in_progress'
  | 'completed'
  /** Set by dispatch only; the driver never moves a job here. */
  | 'cancelled';

export type AssignmentType = 'shuttle' | 'transfer';

/** `time` is an ISO 8601 timestamp with the operator's UTC offset. */
export type TimePlace = { time: string; place: string };

/** Full ISO timestamp (not "HH:mm" as in the brief) so stops after midnight are unambiguous. */
export type ItineraryStop = { time: string; stop: string };

/** `stop`: the driver arrived at this middle stop of the itinerary (only while in progress). */
export type StatusEvent = { status: AssignmentStatus; at: string; stop?: number };

/** Fields dispatch can change; the driver acknowledges changes to these only. */
export type ChangeField =
  | 'start.time'
  | 'start.place'
  | 'end.time'
  | 'end.place'
  | 'bus.plate'
  | 'client'
  | 'passengers'
  | 'itinerary'
  | 'status';

export type FieldChange = {
  field: ChangeField;
  from: string | number | null;
  to: string | number | null;
};

/** What dispatch changed since the revision the driver last acknowledged. */
export type PendingChange = {
  revision: number;
  changedAt: string;
  kind: 'updated' | 'added' | 'cancelled';
  changes: FieldChange[];
};

export type Assignment = {
  id: string;
  type: AssignmentType;
  client: string;
  bus: { plate: string; seats: number };
  start: TimePlace;
  end: TimePlace;
  passengers: number;
  itinerary: ItineraryStop[];
  status: AssignmentStatus;
  statusHistory: StatusEvent[];
  /** Bumped by dispatch writes only, never by the driver's status updates. */
  revision: number;
  pendingChange: PendingChange | null;
  updatedAt: string;
};

/** `stop`: the middle stop the step arrives at (or goes back to), see `Step`. */
export type AssignmentStatusUpdate = {
  status: AssignmentStatus;
  from: AssignmentStatus;
  stop?: number;
};
export type AcknowledgeRequest = { revision: number };
