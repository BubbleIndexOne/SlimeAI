// __tests__/auth/auth.jwt-refresh.test.ts
// Unit tests: single-flight 401 refresh logic in HttpClient.

import { HttpClient } from '../../src/shared/api/HttpClient';
import { tokenStorageService } from '../../src/features/auth/services/tokenStorage.service';

jest.mock('../../src/features/auth/services/tokenStorage.service', () => ({
  tokenStorageService: {
    getAccessToken: jest.fn(),
    getRefreshToken: jest.fn(),
    saveTokens: jest.fn(),
    clearTokens: jest.fn(),
  },
}));

const mockedStorage = tokenStorageService as jest.Mocked<typeof tokenStorageService>;

describe('HttpClient — single-flight 401 refresh', () => {
  let client: HttpClient;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn();
    globalThis.fetch = fetchMock;
    client = new HttpClient('http://localhost:3000');
    jest.clearAllMocks();
  });

  it('retries request with new token after a 401 triggers refresh', async () => {
    mockedStorage.getAccessToken.mockResolvedValueOnce('expired-token').mockResolvedValueOnce('new-token');
    mockedStorage.getRefreshToken.mockResolvedValue('valid-refresh');
    mockedStorage.saveTokens.mockResolvedValue(undefined);

    const unauthorized = new Response('{}', { status: 401 });
    const refreshSuccess = new Response(
      JSON.stringify({ accessToken: 'new-token', refreshToken: 'new-refresh' }),
      { status: 200 },
    );
    const retrySuccess = new Response(JSON.stringify({ data: 'ok' }), { status: 200 });

    fetchMock
      .mockResolvedValueOnce(unauthorized)
      .mockResolvedValueOnce(refreshSuccess)
      .mockResolvedValueOnce(retrySuccess);

    const result = await client.get('/protected');
    expect(result).toEqual({ data: 'ok' });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('issues only one refresh call when two requests 401 simultaneously', async () => {
    mockedStorage.getAccessToken.mockResolvedValue('expired').mockResolvedValue('new-token');
    mockedStorage.getRefreshToken.mockResolvedValue('valid-refresh');
    mockedStorage.saveTokens.mockResolvedValue(undefined);

    const unauthorized = () => Promise.resolve(new Response('{}', { status: 401 }));
    const refreshResponse = new Response(
      JSON.stringify({ accessToken: 'new-token', refreshToken: 'new-refresh' }),
      { status: 200 },
    );
    const success = () => Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    fetchMock
      .mockImplementationOnce(unauthorized)
      .mockImplementationOnce(unauthorized)
      .mockResolvedValueOnce(refreshResponse)
      .mockImplementationOnce(success)
      .mockImplementationOnce(success);

    await Promise.all([client.get('/a'), client.get('/b')]);
    const refreshCalls = fetchMock.mock.calls.filter(([url]: [string]) =>
      String(url).includes('/auth/refresh'),
    );
    expect(refreshCalls.length).toBe(1);
  });

  it('throws ApiError without retry when refresh token is missing', async () => {
    mockedStorage.getAccessToken.mockResolvedValue('expired');
    mockedStorage.getRefreshToken.mockResolvedValue(null);

    fetchMock.mockResolvedValue(new Response('{}', { status: 401 }));

    await expect(client.get('/protected')).rejects.toMatchObject({ statusCode: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
