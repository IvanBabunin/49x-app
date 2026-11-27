import '@/i18n';

import { render, screen } from '@testing-library/react-native';

import type { AssignmentStatus } from '@/types/models/assignment';

import { StatusPill } from './StatusPill';

const LABELS: [AssignmentStatus, string][] = [
  ['not_started', 'Not started'],
  ['on_the_way', 'On the way'],
  ['arrived_at_pickup', 'Arrived at pickup'],
  ['in_progress', 'In progress'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
];

describe('StatusPill', () => {
  it.each(LABELS)('renders the %s label and a spoken status', (status, label) => {
    render(<StatusPill status={status} />);

    expect(screen.getByText(label)).toBeTruthy();
    expect(screen.getByLabelText(`Status: ${label}`)).toBeTruthy();
  });

  it('renders the cancelled icon next to its label', () => {
    render(<StatusPill status="cancelled" />);

    expect(screen.getByText('Cancelled')).toBeTruthy();
    expect(screen.getByTestId('status-icon-cancelled')).toBeTruthy();
  });
});
