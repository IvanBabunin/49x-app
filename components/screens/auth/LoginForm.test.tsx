import '@/i18n';

import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { installMockServer } from '@/helpers/api/mock/adapter';
import { createWrapper } from '@/hooks/api/auth/test-utils';
import { useAuthStore } from '@/store/auth';

import { LoginForm } from './LoginForm';

beforeAll(installMockServer);
beforeEach(() => useAuthStore.setState({ status: 'signedOut', user: null }));

const fill = (identifier: string, password: string) => {
  fireEvent.changeText(screen.getByLabelText('Phone or email'), identifier);
  fireEvent.changeText(screen.getByLabelText('Password'), password);
  fireEvent.press(screen.getByText('Sign in'));
};

describe('LoginForm', () => {
  it('signs in with a phone number against the mock server', async () => {
    render(<LoginForm />, { wrapper: createWrapper() });
    fill('+31 6 1234 5678', 'driver123');
    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedIn'));
    expect(useAuthStore.getState().user?.id).toBe('drv-014');
  });

  it('shows a translated error for a wrong password and stays signed out', async () => {
    render(<LoginForm />, { wrapper: createWrapper() });
    fill('driver@dispatch.test', 'wrong');
    expect(await screen.findByText('Wrong phone, email or password')).toBeTruthy();
    expect(useAuthStore.getState().status).toBe('signedOut');
  });

  it('validates the identifier before calling the server', async () => {
    render(<LoginForm />, { wrapper: createWrapper() });
    fill('12ab', 'driver123');
    expect(await screen.findByText('Enter a valid phone number or email')).toBeTruthy();
  });

  it('fills the demo account from the hint', async () => {
    render(<LoginForm />, { wrapper: createWrapper() });
    fireEvent.press(screen.getByText('Demo account'));
    fireEvent.press(screen.getByText('Sign in'));
    await waitFor(() => expect(useAuthStore.getState().status).toBe('signedIn'));
  });
});
