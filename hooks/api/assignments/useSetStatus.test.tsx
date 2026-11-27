import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { demoApi } from '@/api/demo';
import { installMockServer } from '@/helpers/api/mock/adapter';
import { queryKeys } from '@/helpers/api/query-keys';
import { tokenStorage } from '@/helpers/storage';
import { authApi } from '@/api/auth';
import type { Assignment } from '@/types/models/assignment';

import { useAcknowledgeChange } from './useAcknowledgeChange';
import { useAssignments } from './useAssignments';
import { useSetStatus } from './useSetStatus';

// gcTime Infinity: no garbage-collection timers left running after the tests.
const newClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: Infinity },
    },
  });

let client: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
const cached = (id: string) =>
  client.getQueryData<Assignment[]>(queryKeys.assignments.list())!.find((a) => a.id === id)!;

async function loadSchedule() {
  const { result } = renderHook(() => useAssignments(), { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
}

beforeAll(installMockServer);

beforeEach(async () => {
  client = newClient();
  // First: a previous test may have left "no signal" on, and sign-in would fail.
  await demoApi.setOffline(false);
  const session = await authApi.login({
    identifier: 'driver@dispatch.test',
    password: 'driver123',
  });
  await tokenStorage.set(session);
  await demoApi.reset();
  await loadSchedule();
});

describe('useSetStatus', () => {
  it('shows the new status before the server answers, then keeps it', async () => {
    const { result } = renderHook(() => useSetStatus(), { wrapper });
    act(() => result.current.mutate({ assignment: cached('asg-1042'), status: 'on_the_way' }));
    await waitFor(() => expect(cached('asg-1042').status).toBe('on_the_way'));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(cached('asg-1042').statusHistory).toHaveLength(1);
  });

  it('puts the previous status back when the server refuses', async () => {
    const { result } = renderHook(() => useSetStatus(), { wrapper });
    act(() => result.current.mutate({ assignment: cached('asg-1042'), status: 'on_the_way' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    act(() => result.current.mutate({ assignment: cached('asg-1043'), status: 'on_the_way' }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ code: 'ANOTHER_ASSIGNMENT_ACTIVE' });
    expect(cached('asg-1043').status).toBe('not_started');
  });

  it('rolls back with a network error when there is no signal', async () => {
    await demoApi.setOffline(true);
    const { result } = renderHook(() => useSetStatus(), { wrapper });
    act(() => result.current.mutate({ assignment: cached('asg-1042'), status: 'on_the_way' }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ code: 'NETWORK' });
    expect(cached('asg-1042').status).toBe('not_started');
  });

  it('undoes the last step', async () => {
    const { result } = renderHook(() => useSetStatus(), { wrapper });
    act(() => result.current.mutate({ assignment: cached('asg-1042'), status: 'on_the_way' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    act(() => result.current.mutate({ assignment: cached('asg-1042'), status: 'not_started' }));
    await waitFor(() => expect(cached('asg-1042').statusHistory).toHaveLength(0));
    expect(cached('asg-1042').status).toBe('not_started');
  });

  it('keeps the status for a fresh app start (new cache, same server state)', async () => {
    const { result } = renderHook(() => useSetStatus(), { wrapper });
    act(() => result.current.mutate({ assignment: cached('asg-1042'), status: 'on_the_way' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    client = newClient();
    await loadSchedule();
    expect(cached('asg-1042').status).toBe('on_the_way');
  });
});

describe('useAcknowledgeChange', () => {
  /** Runs a dispatcher change and waits until the cache shows it; returns the changed job id. */
  async function dispatchChange() {
    const { assignmentId } = await demoApi.dispatchChange();
    await client.invalidateQueries({ queryKey: queryKeys.assignments.all() });
    await waitFor(() => expect(cached(assignmentId).pendingChange).not.toBeNull());
    return assignmentId;
  }

  it('clears the pending change in the cache', async () => {
    const id = await dispatchChange();
    const { result } = renderHook(() => useAcknowledgeChange(), { wrapper });
    const { revision } = cached(id).pendingChange!;
    act(() => result.current.mutate({ id, revision }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(cached(id).pendingChange).toBeNull();
  });

  it('refetches when dispatch changed the job again', async () => {
    const id = await dispatchChange();
    const stale = cached(id).pendingChange!.revision;
    await demoApi.dispatchChange(); // the next scenario moves the pickup of the same job

    const { result } = renderHook(() => useAcknowledgeChange(), { wrapper });
    act(() => result.current.mutate({ id, revision: stale }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    await waitFor(() => expect(cached(id).pendingChange!.revision).toBe(stale + 1));
  });
});
