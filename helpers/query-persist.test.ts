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
});
