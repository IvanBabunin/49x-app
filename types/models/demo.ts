export type DemoScenario = 'time_moved' | 'place_changed' | 'added' | 'cancelled';
export type DispatchChangeResponse = { scenario: DemoScenario; assignmentId: string };
