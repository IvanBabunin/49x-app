import { AxiosError, create } from 'axios';

import { requestLog } from './request-log';

function instanceReplying(status: number) {
  const instance = create({ baseURL: 'https://api.test' });
  instance.defaults.adapter = async (config) => {
    const response = { status, statusText: '', headers: {}, config, data: {} };
    if (status >= 400) {
      throw new AxiosError('fail', String(status), config, null, response);
    }
    return response;
  };
  requestLog.attach(instance);
  return instance;
}

describe('requestLog', () => {
  beforeEach(() => requestLog.clear());

  it('records method, path without the query, and status, newest first', async () => {
    const instance = instanceReplying(200);
    await instance.get('/items?token=secret');
    await instance.post('/cart/items');

    const [last, first] = requestLog.get();
    expect(last).toMatchObject({ method: 'POST', path: '/cart/items', status: 200 });
    expect(first).toMatchObject({ method: 'GET', path: '/items', status: 200 });
  });

  it('records failed requests and rethrows', async () => {
    const instance = instanceReplying(409);
    await expect(instance.post('/cart/items')).rejects.toThrow();
    expect(requestLog.get()[0]).toMatchObject({ status: 409 });
  });

  it('keeps the last 30', async () => {
    const instance = instanceReplying(200);
    for (let i = 0; i < 35; i++) await instance.get(`/r/${i}`);
    expect(requestLog.get()).toHaveLength(30);
    expect(requestLog.get()[0].path).toBe('/r/34');
  });
});
