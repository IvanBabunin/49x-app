import '@/i18n';

import { render, screen } from '@testing-library/react-native';

import type { ItineraryStop } from '@/types/models/assignment';

import { RouteLine } from './RouteLine';

const START = '2026-12-02T23:40:00+01:00';
const STOPS: ItineraryStop[] = [
  { time: START, stop: 'Central Bus Station' },
  { time: '2026-12-02T23:58:00+01:00', stop: 'Ring Road Hub' },
  { time: '2026-12-03T00:20:00+01:00', stop: 'Harbor Depot' },
];

describe('RouteLine', () => {
  it('marks only the stop after midnight with +1', () => {
    render(
      <RouteLine stops={STOPS} startTime={START} status="not_started" now={new Date(START)} />,
    );

    expect(screen.getAllByText('+1')).toHaveLength(1);
    expect(screen.getByLabelText('00:20, Harbor Depot, next day')).toBeTruthy();
  });

  it('greys the stops already behind the bus while in progress', () => {
    render(
      <RouteLine
        stops={STOPS}
        startTime={START}
        status="in_progress"
        now={new Date('2026-12-03T00:05:00+01:00')}
      />,
    );

    expect(screen.getByLabelText('23:40, Central Bus Station, passed')).toBeTruthy();
    expect(screen.getByLabelText('23:58, Ring Road Hub, passed')).toBeTruthy();
    expect(screen.getByLabelText('00:20, Harbor Depot, next day')).toBeTruthy();
  });

  it('greys nothing before the job starts', () => {
    render(
      <RouteLine
        stops={STOPS}
        startTime={START}
        status="on_the_way"
        now={new Date('2026-12-03T00:05:00+01:00')}
      />,
    );
    expect(screen.queryByLabelText(/passed/)).toBeNull();
  });
});
