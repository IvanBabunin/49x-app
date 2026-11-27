import '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { UpdateBanner } from './UpdateBanner';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const wrapper = ({ children }: { children: ReactNode }) => (
  <SafeAreaProvider initialMetrics={METRICS}>{children}</SafeAreaProvider>
);

describe('UpdateBanner', () => {
  it('offers a restart when an update is ready', () => {
    const onRestart = jest.fn();
    render(<UpdateBanner visible restarting={false} onRestart={onRestart} />, { wrapper });

    expect(screen.getByText('A new version is ready.')).toBeTruthy();
    fireEvent.press(screen.getByText('Restart'));
    expect(onRestart).toHaveBeenCalled();
  });

  it('renders nothing otherwise', () => {
    render(<UpdateBanner visible={false} restarting={false} onRestart={jest.fn()} />, {
      wrapper,
    });

    expect(screen.queryByText('A new version is ready.')).toBeNull();
  });
});
