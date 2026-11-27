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
  it('persists nothing personal: the session and profile stay out of MMKV', () => {
    const client = new QueryClient();
    client.setQueryData(queryKeys.auth.me(), { id: '1' });
    client.setQueryData(queryKeys.profile.detail(), { id: '1' });

    expect(persisted(client)).toEqual([]);
    client.clear();
  });
});
