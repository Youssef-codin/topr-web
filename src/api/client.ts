import type { Account, CreatedTopup, NewTransfer, Page, Person, Topup, Transfer } from '#/types';
import api from './axios';

const MAX_PAGE_SIZE = 100;

async function get<T>(path: string, params?: Record<string, string | number>): Promise<T> {
  const response = await api.get<T>(path, { params });
  return response.data;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await api.post<T>(path, body);
  return response.data;
}

/** Every item of a paged list, newest first. The totals on screen need all of them. */
async function getAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | null = null;
  do {
    const params: Record<string, string | number> = { limit: MAX_PAGE_SIZE };
    if (cursor) params.cursor = cursor;
    const page: Page<T> = await get<Page<T>>(path, params);
    items.push(...page.items);
    cursor = page.next_cursor;
  } while (cursor);
  return items;
}

export const accountApi = {
  me: () => get<Account>('/accounts/me'),

  open: (username: string) => post<Account>('/accounts', { username }),

  search: async (username: string) => {
    const page = await get<Page<Person>>('/accounts', { username });
    return page.items;
  },
};

/** The app waits for this before it opens, so it gives up rather than hang. */
const DEMO_RESET_TIMEOUT_MS = 10_000;

export const demoApi = {
  reset: async () => {
    const response = await api.post<Account>('/demo/reset', null, {
      timeout: DEMO_RESET_TIMEOUT_MS,
    });
    return response.data;
  },
};

/** Sending the same id again returns the stored result instead of moving money twice. */
export const transferApi = {
  list: () => getAll<Transfer>('/transfers'),

  create: (id: string, transfer: NewTransfer) => post<Transfer>('/transfers', { id, ...transfer }),

  cancel: async (id: string) => {
    const response = await api.delete<Transfer>(`/transfers/${id}`);
    return response.data;
  },
};

export const topupApi = {
  list: () => getAll<Topup>('/topups'),

  get: (id: string) => get<Topup>(`/topups/${id}`),

  create: (id: string, amount: number) => post<CreatedTopup>('/topups', { id, amount }),
};
