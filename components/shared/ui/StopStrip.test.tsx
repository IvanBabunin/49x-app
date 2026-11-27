import '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { darkTheme, ThemeContext } from '@/theme';

import type { ItineraryStop } from '@/types/models/assignment';

import { StopStrip } from './StopStrip';

let mockReduceMotion = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-reanimated'),
  useReducedMotion: () => mockReduceMotion,
}));

const STOPS: ItineraryStop[] = [
  { time: '2026-12-02T07:45:00+01:00', stop: 'Hotel Krasnapolsky' },
  { time: '2026-12-02T08:30:00+01:00', stop: 'Schiphol Plaza' },
  { time: '2026-12-02T09:40:00+01:00', stop: 'Zaanse Schans' },
  { time: '2026-12-02T11:30:00+01:00', stop: 'Keukenhof' },
];
const BEFORE = new Date('2026-12-02T07:00:00+01:00');
const ROUTE = 'Route from Hotel Krasnapolsky to Keukenhof, 4 stops.';

const dots = () =>
  STOPS.map((_, i) => screen.getByTestId(new RegExp(`^stop-dot-${i}-`)).props.testID);
const fillWidth = () => StyleSheet.flatten(screen.getByTestId('stop-strip-fill').props.style).width;
// Jest reports fontScale 2, so labels are judged at the caption cap (1.6x).
const layout = (width: number) =>
  fireEvent(screen.getByLabelText(/^Route from /), 'layout', {
    nativeEvent: { layout: { width, height: 40 } },
  });
const shownLabels = () =>
  screen
    .getByTestId('stop-strip-labels')
    .findAll((node) => typeof node.type === 'string' && typeof node.props.children === 'string')
    .map((node) => node.props.children as string);

describe('StopStrip', () => {
  it('shows first and last stop names before it is measured', () => {
    render(<StopStrip stops={STOPS} status="not_started" now={BEFORE} />);

    expect(screen.getByText('Hotel Krasnapolsky')).toBeTruthy();
    expect(screen.getByText('Keukenhof')).toBeTruthy();
  });

  it('labels each stop by its name up to the first comma, keeping full names for a11y', () => {
    const stops: ItineraryStop[] = [
      { time: '2026-12-02T05:20:00+01:00', stop: 'Central Bus Station, Bay 4' },
      { time: '2026-12-02T05:40:00+01:00', stop: 'Market Square' },
      { time: '2026-12-02T06:10:00+01:00', stop: 'Northfield Plant, Gate 2' },
    ];
    render(<StopStrip stops={stops} status="not_started" now={BEFORE} />);
    layout(900);

    expect(shownLabels()).toEqual(['Central Bus Station', 'Market Square', 'Northfield Plant']);
    expect(
      screen.getByLabelText(
        'Route from Central Bus Station, Bay 4 to Northfield Plant, Gate 2, 3 stops. Not started',
      ),
    ).toBeTruthy();
  });

  it('shows every stop name when the strip is wide enough', () => {
    render(<StopStrip stops={STOPS} status="not_started" now={BEFORE} />);
    layout(1100);

    expect(shownLabels()).toEqual(STOPS.map((s) => s.stop));
  });

  it('drops middle names that do not fit whole instead of cutting them', () => {
    render(<StopStrip stops={STOPS} status="not_started" now={BEFORE} />);
    layout(640);

    expect(shownLabels()).toEqual(['Hotel Krasnapolsky', 'Zaanse Schans', 'Keukenhof']);
  });

  it('keeps only first and last on a narrow strip', () => {
    render(<StopStrip stops={STOPS} status="not_started" now={BEFORE} />);
    layout(400);

    expect(shownLabels()).toEqual(['Hotel Krasnapolsky', 'Keukenhof']);
  });

  it('not started: grey line, every dot hollow', () => {
    render(<StopStrip stops={STOPS} status="not_started" now={BEFORE} />);

    expect(dots()).toEqual([
      'stop-dot-0-upcoming',
      'stop-dot-1-upcoming',
      'stop-dot-2-upcoming',
      'stop-dot-3-upcoming',
    ]);
    expect(screen.queryByTestId('stop-strip-fill')).toBeNull();
    expect(screen.getByLabelText(`${ROUTE} Not started`)).toBeTruthy();
  });

  it('on the way: the first dot rings green', () => {
    render(<StopStrip stops={STOPS} status="on_the_way" now={BEFORE} />);

    expect(dots()[0]).toBe('stop-dot-0-current');
    expect(
      dots()
        .slice(1)
        .every((id) => id.endsWith('upcoming')),
    ).toBe(true);
    expect(screen.queryByTestId('stop-strip-fill')).toBeNull();
    expect(screen.getByLabelText(`${ROUTE} Heading to Hotel Krasnapolsky`)).toBeTruthy();
  });

  it('arrived at pickup: the first dot fills', () => {
    render(<StopStrip stops={STOPS} status="arrived_at_pickup" now={BEFORE} />);

    expect(dots()[0]).toBe('stop-dot-0-reached');
    expect(
      dots()
        .slice(1)
        .every((id) => id.endsWith('upcoming')),
    ).toBe(true);
    expect(screen.getByLabelText(`${ROUTE} At Hotel Krasnapolsky`)).toBeTruthy();
  });

  it('in progress: fills to the last passed stop and rings the next one', () => {
    render(
      <StopStrip stops={STOPS} status="in_progress" now={new Date('2026-12-02T09:00:00+01:00')} />,
    );

    expect(dots()).toEqual([
      'stop-dot-0-reached',
      'stop-dot-1-reached',
      'stop-dot-2-current',
      'stop-dot-3-upcoming',
    ]);
    expect(fillWidth()).toBe(`${(1 / 3) * 100}%`);
    expect(screen.getByLabelText(`${ROUTE} Next stop Zaanse Schans`)).toBeTruthy();
  });

  it('in progress past every stop time: the drop-off stays the next stop', () => {
    render(
      <StopStrip stops={STOPS} status="in_progress" now={new Date('2026-12-02T12:00:00+01:00')} />,
    );

    expect(dots()[3]).toBe('stop-dot-3-current');
    expect(dots()[2]).toBe('stop-dot-2-reached');
  });

  it('completed: the whole strip is green', () => {
    render(<StopStrip stops={STOPS} status="completed" now={BEFORE} />);

    expect(dots().every((id) => id.endsWith('reached'))).toBe(true);
    expect(fillWidth()).toBe('100%');
    expect(screen.getByLabelText(`${ROUTE} All stops done`)).toBeTruthy();
  });

  it('cancelled: red dots and struck stop names', () => {
    render(<StopStrip stops={STOPS} status="cancelled" now={BEFORE} />);

    expect(dots().every((id) => id.endsWith('cancelled'))).toBe(true);
    expect(StyleSheet.flatten(screen.getByText('Keukenhof').props.style)).toMatchObject({
      textDecorationLine: 'line-through',
    });
    expect(screen.getByLabelText(`${ROUTE} Cancelled`)).toBeTruthy();
  });

  describe('bus light', () => {
    const IN_PROGRESS = new Date('2026-12-02T09:00:00+01:00');
    afterEach(() => {
      mockReduceMotion = false;
    });
    const renderAt = (status: 'in_progress' | 'arrived_at_pickup', dark: boolean) => {
      const strip = <StopStrip stops={STOPS} status={status} now={IN_PROGRESS} />;
      render(
        dark ? <ThemeContext.Provider value={darkTheme}>{strip}</ThemeContext.Provider> : strip,
      );
      layout(400);
    };

    it('rides the filled line at night while the job is in progress', () => {
      renderAt('in_progress', true);
      expect(screen.getByTestId('stop-strip-bus')).toBeTruthy();
    });

    it('stays off by day and when the bus is not moving', () => {
      renderAt('in_progress', false);
      expect(screen.queryByTestId('stop-strip-bus')).toBeNull();
      screen.unmount();
      renderAt('arrived_at_pickup', true);
      expect(screen.queryByTestId('stop-strip-bus')).toBeNull();
    });

    it('stays off under Reduce Motion', () => {
      mockReduceMotion = true;
      renderAt('in_progress', true);
      expect(screen.queryByTestId('stop-strip-bus')).toBeNull();
    });
  });
});
