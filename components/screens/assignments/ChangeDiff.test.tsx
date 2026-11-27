import '@/i18n';

import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { ChangeDiff } from './ChangeDiff';

describe('ChangeDiff', () => {
  it('shows a moved start time with the old time marked as old', () => {
    render(
      <ChangeDiff
        changes={[
          {
            field: 'start.time',
            from: '2026-12-02T05:20:00+01:00',
            to: '2026-12-02T05:50:00+01:00',
          },
        ]}
      />,
    );

    expect(screen.getByText('Pickup time')).toBeTruthy();
    expect(screen.getByText('05:50')).toBeTruthy();
    const old = screen.getByLabelText('was 05:20');
    expect(StyleSheet.flatten(old.props.style)).toMatchObject({
      textDecorationLine: 'line-through',
    });
  });

  it('translates a cancellation', () => {
    render(<ChangeDiff changes={[{ field: 'status', from: 'scheduled', to: 'cancelled' }]} />);

    expect(screen.getByText('Cancelled')).toBeTruthy();
    expect(screen.getByLabelText('was Scheduled')).toBeTruthy();
  });
});
