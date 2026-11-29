import '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { makeAssignment } from '@/helpers/assignment/test-utils';
import type { Assignment } from '@/types/models/assignment';

import { AssignmentRow } from './AssignmentRow';

const NOW = new Date('2026-12-02T04:55:00+01:00');
const renderRow = (assignment: Assignment, onOpen = jest.fn()) =>
  render(<AssignmentRow assignment={assignment} now={NOW} onOpen={onOpen} />);

describe('AssignmentRow', () => {
  it('shows the time range, plate, route, client, passengers and status strip', () => {
    const onOpen = jest.fn();
    const assignment = makeAssignment();
    renderRow(assignment, onOpen);

    expect(screen.getByText('05:20')).toBeTruthy();
    expect(screen.getByText('– 06:10')).toBeTruthy();
    expect(screen.getByText('ABC-123')).toBeTruthy();
    expect(screen.getByText('Northfield Manufacturing · 42 passengers')).toBeTruthy();
    expect(screen.getByLabelText(/^Route from .*Not started$/)).toBeTruthy();
    expect(screen.getByTestId('stop-dot-0-upcoming')).toBeTruthy();
    fireEvent.press(screen.getByText('Central Bus Station, Bay 4 → Northfield Plant, Gate 2'));
    expect(onOpen).toHaveBeenCalledWith(assignment.id);
  });

  it('marks an end time after midnight with +1', () => {
    const assignment = makeAssignment({
      start: { time: '2026-12-02T23:40:00+01:00', place: 'Central Bus Station, Bay 1' },
      end: { time: '2026-12-03T00:55:00+01:00', place: 'Harbor Depot' },
    });
    renderRow(assignment);

    expect(screen.getByText('– 00:55')).toBeTruthy();
    expect(screen.getByText('+1')).toBeTruthy();
  });

  it('shows no +1 when the job ends the same day', () => {
    renderRow(makeAssignment());
    expect(screen.queryByText('+1')).toBeNull();
  });

  it('flags an unacknowledged dispatcher change', () => {
    const assignment = makeAssignment({
      pendingChange: {
        revision: 2,
        changedAt: '2026-12-01T19:00:00+01:00',
        kind: 'updated',
        changes: [
          {
            field: 'start.time',
            from: '2026-12-02T05:20:00+01:00',
            to: '2026-12-02T05:50:00+01:00',
          },
        ],
      },
    });
    renderRow(assignment);
    expect(screen.getByText('Changed')).toBeTruthy();
  });

  it('stamps a cancelled job with one tag and a struck red strip, not a struck place', () => {
    renderRow(makeAssignment({ status: 'cancelled' }));

    expect(screen.getAllByText('Cancelled')).toHaveLength(1);
    expect(screen.getByLabelText(/^Route from .*Cancelled$/)).toBeTruthy();
    expect(screen.getByTestId('stop-dot-0-cancelled')).toBeTruthy();
    const place = screen.getByText('Central Bus Station, Bay 4 → Northfield Plant, Gate 2');
    expect(StyleSheet.flatten(place.props.style).textDecorationLine).toBeUndefined();
  });
});
