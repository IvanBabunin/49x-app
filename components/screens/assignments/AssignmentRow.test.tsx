import '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { makeAssignment } from '@/helpers/assignment/test-utils';

import { AssignmentRow } from './AssignmentRow';

describe('AssignmentRow', () => {
  it('shows start time, client, plate, passengers and status', () => {
    const onPress = jest.fn();
    render(<AssignmentRow assignment={makeAssignment()} onPress={onPress} />);

    expect(screen.getByText('05:20')).toBeTruthy();
    expect(screen.getByText('Northfield Manufacturing')).toBeTruthy();
    expect(screen.getByText('ABC-123')).toBeTruthy();
    expect(screen.getByText('42')).toBeTruthy();
    expect(screen.getByText('Not started')).toBeTruthy();
    fireEvent.press(screen.getByText('Central Bus Station, Bay 4'));
    expect(onPress).toHaveBeenCalled();
  });

  it('marks an end time after midnight with +1', () => {
    const assignment = makeAssignment({
      start: { time: '2026-12-02T23:40:00+01:00', place: 'Central Bus Station, Bay 1' },
      end: { time: '2026-12-03T00:55:00+01:00', place: 'Harbor Depot' },
    });
    render(<AssignmentRow assignment={assignment} onPress={jest.fn()} />);

    expect(screen.getByText('00:55')).toBeTruthy();
    expect(screen.getByText('+1')).toBeTruthy();
  });

  it('shows no +1 when the job ends the same day', () => {
    render(<AssignmentRow assignment={makeAssignment()} onPress={jest.fn()} />);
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
    render(<AssignmentRow assignment={assignment} onPress={jest.fn()} />);
    expect(screen.getByText('Changed')).toBeTruthy();
  });

  it('stamps a cancelled job', () => {
    render(
      <AssignmentRow assignment={makeAssignment({ status: 'cancelled' })} onPress={jest.fn()} />,
    );
    expect(screen.getByText('Cancelled')).toBeTruthy();
    expect(screen.getByTestId('status-icon-cancelled')).toBeTruthy();
  });
});
