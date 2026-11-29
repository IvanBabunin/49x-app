import { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/helpers/api/query-keys';

import { persistOptions } from './query-persist';

const persisted = (client: QueryClient) =>
  client
    .getQueryCache()
    .getAll()
    .filter((query) => persistOptions.dehydrateOptions?.shouldDehydrateQuery?.(query))
    .map((query) => query.queryKey[0]);

describe('persistOptions', () => {
  it('keeps the schedule for a cold start without signal, but not the session', () => {
    const client = new QueryClient();
    client.setQueryData(queryKeys.auth.me(), { id: '1' });
    client.setQueryData(queryKeys.assignments.list(), []);

    expect(persisted(client)).toEqual(['assignments']);
    client.clear();
  });

  it('keeps the last schedule after a refresh failed with no signal', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    client.setQueryData(queryKeys.assignments.list(), [{ id: 'asg-1042' }]);
    await client
      .fetchQuery({
        queryKey: queryKeys.assignments.list(),
        queryFn: () => Promise.reject(new Error('no signal')),
      })
      .catch(() => undefined);

    expect(client.getQueryState(queryKeys.assignments.list())?.status).toBe('error');
    expect(persisted(client)).toEqual(['assignments']);
    client.clear();
  });

  it('does not keep a schedule that never loaded', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    await client
      .fetchQuery({
        queryKey: queryKeys.assignments.list(),
        queryFn: () => Promise.reject(new Error('no signal')),
      })
      .catch(() => undefined);

    expect(persisted(client)).toEqual([]);
    client.clear();
  });
});
