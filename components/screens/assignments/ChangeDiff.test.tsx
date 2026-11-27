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

  it('lists a changed route stop by stop, with moved times as old → new', () => {
    render(
      <ChangeDiff
        changes={[
          {
            field: 'itinerary',
            from: '23:40 Central Bus Station, Bay 1 · 00:10 Westpoort Station · 00:30 Depot North',
            to: '00:10 Central Bus Station, Bay 1 · 00:10 Westpoort Station · 01:25 Harbor Terminal',
          },
        ]}
      />,
    );

    expect(screen.getByText('Route')).toBeTruthy();
    expect(screen.getByText('Central Bus Station')).toBeTruthy();
    expect(screen.getByText('Westpoort Station')).toBeTruthy();
    expect(screen.getByText('Harbor Terminal')).toBeTruthy();
    const moved = screen.getByLabelText('was 23:40');
    expect(StyleSheet.flatten(moved.props.style)).toMatchObject({
      textDecorationLine: 'line-through',
    });
    expect(screen.queryByLabelText('was 00:10')).toBeNull();
    expect(StyleSheet.flatten(screen.getByText('Depot North').props.style)).toMatchObject({
      textDecorationLine: 'line-through',
    }); // Drawn on the route strip: moved stop ringed, unchanged plain, dropped stop in red.
    expect(screen.getByTestId('route-dot-0-moved')).toBeTruthy();
    expect(screen.getByTestId('route-dot-1-same')).toBeTruthy();
    expect(screen.getByTestId('route-dot-3-removed')).toBeTruthy();
  });
});
