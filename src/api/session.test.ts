import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useAuthStore } from '#/store/auth-store';
import api from './axios';
import { refreshSession, signInUrl } from './portl';

const fetchMock = vi.fn();
let answers: { status: number; data: unknown }[] = [];
let sentTokens: unknown[] = [];

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'https://accounts.example.com/pay');
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('window', { location: { origin: 'https://topr.example.com' } });
  fetchMock.mockReset();
  sentTokens = [];
  useAuthStore.getState().signedIn('old');
  api.defaults.adapter = async (config) => {
    sentTokens.push(config.headers.Authorization);
    const answer = answers.shift() ?? { status: 500, data: {} };
    const response = { ...answer, statusText: '', headers: {}, config };
    if (answer.status < 400) return response;
    const { AxiosError } = await import('axios');
    throw new AxiosError('failed', undefined, config, null, response);
  };
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const portlAnswers = (status: number, body: unknown) =>
  fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status }));

test('sign-in returns to a page on this origin', () => {
  const url = new URL(signInUrl('/payments'));
  expect(url.origin + url.pathname).toBe('https://accounts.example.com/account/sign-in');
  expect(url.searchParams.get('product')).toBe('topr');
  expect(url.searchParams.get('return_to')).toBe('https://topr.example.com/payments');
});

test('an expired token is replaced once and the request sent again', async () => {
  portlAnswers(200, { token: 'new' });
  answers = [
    { status: 401, data: {} },
    { status: 200, data: 'ok' },
  ];
  const response = await api.get('/accounts/me');
  expect(response.data).toBe('ok');
  expect(sentTokens).toEqual(['Bearer old', 'Bearer new']);
});

test('a second 401 is not retried', async () => {
  portlAnswers(200, { token: 'new' });
  answers = [
    { status: 401, data: {} },
    { status: 401, data: {} },
  ];
  await expect(api.get('/accounts/me')).rejects.toThrow();
  expect(sentTokens).toHaveLength(2);
});

test('simultaneous refreshes share one request', async () => {
  portlAnswers(200, { token: 'new' });
  await Promise.all([refreshSession(), refreshSession()]);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('no session is signed out, but a rate limit is not', async () => {
  portlAnswers(401, {});
  await refreshSession();
  expect(useAuthStore.getState().status).toBe('signed-out');
  portlAnswers(429, {});
  await refreshSession();
  expect(useAuthStore.getState().status).toBe('unavailable');
});

test("the gateway's 403 signs out, Topr's own does not", async () => {
  answers = [{ status: 403, data: { error: 'open an account first' } }];
  await expect(api.get('/accounts/me')).rejects.toThrow();
  expect(useAuthStore.getState().status).toBe('signed-in');
  answers = [{ status: 403, data: { message: 'Forbidden' } }];
  await expect(api.get('/accounts/me')).rejects.toThrow();
  expect(useAuthStore.getState().status).toBe('signed-out');
});
