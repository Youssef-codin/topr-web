import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useAuthStore } from '#/store/auth-store';
import api from './axios';
import { demoUrl, resetDemoIfAsked } from './demo';

const replaceState = vi.fn();
let sent: string[] = [];
let status = 200;

function visit(path: string) {
  const { href, origin, search } = new URL(path, 'https://topr.example.com');
  vi.stubGlobal('window', {
    location: { href, origin, search },
    history: { state: null, replaceState },
  });
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'https://accounts.example.com/pay');
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  replaceState.mockReset();
  sent = [];
  status = 200;
  useAuthStore.getState().signedIn('token');
  api.defaults.adapter = async (config) => {
    sent.push(`${config.method} ${config.url}`);
    const response = { status, data: { error: 'no' }, statusText: '', headers: {}, config };
    if (status < 400) return response;
    const { AxiosError } = await import('axios');
    throw new AxiosError('failed', undefined, config, null, response);
  };
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('the demo link fills in the demo account and returns to a marked dashboard', () => {
  visit('/');
  const url = new URL(demoUrl());
  expect(url.searchParams.get('demo')).toBe('1');
  expect(url.searchParams.get('return_to')).toBe('https://topr.example.com/dashboard?demo=1');
});

test('a visit from the demo button resets the balance once', async () => {
  visit('/dashboard?demo=1&tab=a');
  await resetDemoIfAsked();
  expect(sent).toEqual(['post /demo/reset']);
  expect(replaceState).toHaveBeenCalledWith(null, '', '/dashboard?tab=a');
});

test('any other visit resets nothing', async () => {
  visit('/dashboard');
  await resetDemoIfAsked();
  expect(sent).toEqual([]);
});

test('a visitor who is not signed in yet keeps the mark for when they are', async () => {
  visit('/dashboard?demo=1');
  useAuthStore.getState().signedOut();
  await resetDemoIfAsked();
  expect(sent).toEqual([]);
  expect(replaceState).not.toHaveBeenCalled();
});

test('a refused reset does not stop the app or sign the user out', async () => {
  visit('/dashboard?demo=1');
  status = 403;
  await resetDemoIfAsked();
  expect(useAuthStore.getState().status).toBe('signed-in');
});
