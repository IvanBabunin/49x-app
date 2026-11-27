import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { assignmentsApi } from '@/api/assignments';
import { authApi } from '@/api/auth';
import { demoApi } from '@/api/demo';
import { installMockServer } from '@/helpers/api/mock/adapter';
import { queryKeys } from '@/helpers/api/query-keys';
import { tokenStorage } from '@/helpers/storage';
import { useAssignments } from '@/hooks/api/assignments/useAssignments';
import type { Assignment } from '@/types/models/assignment';

import { useDemoAction, useDemoOffline } from './useDemoAction';

let client: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
const list = () => client.getQueryData<Assignment[]>(queryKeys.assignments.list()) ?? [];

beforeAll(installMockServer);

beforeEach(async () => {
  client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });
  await demoApi.setOffline(false);
  await tokenStorage.set(
    await authApi.login({ identifier: 'driver@dispatch.test', password: 'driver123' }),
  );
  await demoApi.reset();
  const { result } = renderHook(() => useAssignments(), { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
});

describe('useDemoAction', () => {
  it('simulates a dispatcher change and refreshes the schedule', async () => {
    const { result } = renderHook(() => useDemoAction(), { wrapper });
    act(() => result.current.mutate({ type: 'dispatchChange' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const id = result.current.data!.assignmentId;
    await waitFor(() => expect(list().find((a) => a.id === id)?.pendingChange).not.toBeNull());
  });

  it('resets every status to the fixture', async () => {
    const job = list().find((a) => a.id === 'asg-1042')!;
    await demoApi.dispatchChange();
    await assignmentsApi.setStatus(job.id, {
      from: 'not_started',
      status: 'on_the_way',
    });
    const { result } = renderHook(() => useDemoAction(), { wrapper });
    act(() => result.current.mutate({ type: 'reset' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await waitFor(() =>
      expect(list().find((a) => a.id === 'asg-1042')?.status).toBe('not_started'),
    );
  });

  it('empties the schedule', async () => {
    const { result } = renderHook(() => useDemoAction(), { wrapper });
    act(() => result.current.mutate({ type: 'empty' }));
    await waitFor(() => expect(list()).toEqual([]));
  });

  it('reports and toggles the no-signal switch', async () => {
    const offline = renderHook(() => useDemoOffline(), { wrapper });
    await waitFor(() => expect(offline.result.current.data).toBe(false));
    const { result } = renderHook(() => useDemoAction(), { wrapper });
    act(() => result.current.mutate({ type: 'offline', enabled: true }));
    await waitFor(() => expect(offline.result.current.data).toBe(true));
  });
});
