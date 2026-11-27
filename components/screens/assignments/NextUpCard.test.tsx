import '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { makeAssignment } from '@/helpers/assignment/test-utils';
import type { Assignment, PendingChange } from '@/types/models/assignment';

import { NextUpCard } from './NextUpCard';

const NOW = new Date('2026-12-02T04:55:00+01:00');
const CHANGE: PendingChange = {
  revision: 2,
  changedAt: '2026-12-01T19:00:00+01:00',
  kind: 'updated',
  changes: [{ field: 'start.place', from: 'Central Bus Station, Bay 4', to: 'Bay 6' }],
};

function renderCard(assignment: Assignment, all: Assignment[] = [assignment]) {
  const handlers = { onAdvance: jest.fn(), onOpen: jest.fn() };
  render(<NextUpCard assignment={assignment} all={all} now={NOW} {...handlers} />);
  return handlers;
}

describe('NextUpCard', () => {
  it('offers "Start trip" for a not-started job and advances on press', () => {
    const { onAdvance } = renderCard(makeAssignment());

    expect(screen.getByText('05:20')).toBeTruthy();
    expect(screen.getByText('Next up · in 25 min')).toBeTruthy();
    fireEvent.press(screen.getByText('Start trip'));
    expect(onAdvance).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['on_the_way', 'Arrived at pickup'],
    ['arrived_at_pickup', 'Start job'],
    ['in_progress', 'Complete'],
  ] as const)('labels the step from %s as "%s"', (status, label) => {
    renderCard(makeAssignment({ status }));
    expect(screen.getByText(label)).toBeTruthy();
  });

  it('asks to review a change before a not-started job can start', () => {
    const { onAdvance, onOpen } = renderCard(
      makeAssignment({ id: 'asg-7', pendingChange: CHANGE }),
    );

    expect(screen.queryByText('Start trip')).toBeNull();
    fireEvent.press(screen.getByText('Review change'));
    expect(onOpen).toHaveBeenCalledWith('asg-7');
    expect(onAdvance).not.toHaveBeenCalled();
  });

  it('keeps the status step for an active job with a change, plus the Changed chip', () => {
    const { onAdvance } = renderCard(
      makeAssignment({ status: 'in_progress', pendingChange: CHANGE }),
    );

    expect(screen.getByText('Changed')).toBeTruthy();
    fireEvent.press(screen.getByText('Complete'));
    expect(onAdvance).toHaveBeenCalled();
  });

  it('explains a block by another active job and links to it', () => {
    const mine = makeAssignment({ id: 'asg-2' });
    const active = makeAssignment({ id: 'asg-1040', status: 'on_the_way' });
    const { onOpen } = renderCard(mine, [mine, active]);

    fireEvent.press(screen.getByText('Finish ASG-1040 first'));
    expect(onOpen).toHaveBeenCalledWith('asg-1040');
  });
});
