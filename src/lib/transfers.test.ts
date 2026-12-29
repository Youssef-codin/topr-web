import { expect, test } from 'vitest';
import type { Transfer } from '#/types';
import { computeMonthSummary } from './dashboard-utils';
import { getRecentRecipients } from './recent-recipients';
import { findArrivals, pastTransfers, scheduledTransfers } from './transfers';

const now = new Date().toISOString();

function transfer(id: string, fields: Partial<Transfer>): Transfer {
  return {
    id,
    from_account: 'me',
    from_username: 'me',
    to_account: 'bob',
    to_username: 'bob',
    amount: 100,
    note: null,
    status: 'completed',
    scheduled_at: null,
    created_at: now,
    updated_at: now,
    ...fields,
  };
}

const fromBob = { from_account: 'bob', from_username: 'bob', to_account: 'me', to_username: 'me' };
const transfers = [
  transfer('sent', {}),
  transfer('received', { ...fromBob, amount: 30 }),
  transfer('failed', { status: 'failed' }),
  transfer('failed-to-me', { ...fromBob, status: 'failed' }),
  transfer('upcoming', { status: 'pending', scheduled_at: now }),
  transfer('upcoming-to-me', { ...fromBob, status: 'pending', scheduled_at: now }),
  transfer('cancelled', { status: 'cancelled', scheduled_at: now }),
];
const ids = (list: Transfer[]) => list.map((item) => item.id);

test('history holds what ran, and only the sender sees a failure', () => {
  expect(ids(pastTransfers(transfers, 'me'))).toEqual(['sent', 'received', 'failed']);
});

test('the schedule holds only what this account scheduled', () => {
  expect(ids(scheduledTransfers(transfers, 'me'))).toEqual(['upcoming', 'cancelled']);
});

test('arrivals are new completed transfers to this account', () => {
  const after = [
    transfer('new-to-me', fromBob),
    transfer('new-sent', {}),
    transfer('new-failed-to-me', { ...fromBob, status: 'failed' }),
    ...transfers.filter((item) => item.id !== 'upcoming-to-me'),
    transfer('upcoming-to-me', { ...fromBob, scheduled_at: now }),
  ];
  expect(ids(findArrivals(transfers, after, 'me'))).toEqual(['new-to-me', 'upcoming-to-me']);
  expect(findArrivals(after, after, 'me')).toEqual([]);
});

test('the month counts only money that moved', () => {
  expect(computeMonthSummary(transfers, 'me')).toEqual({
    totalSentInPiastres: 100,
    totalReceivedInPiastres: 30,
    transactionsCount: 2,
  });
});

test('recent recipients are listed once', () => {
  expect(getRecentRecipients(transfers, 'me')).toEqual([{ id: 'bob', username: 'bob' }]);
});
