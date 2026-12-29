import type { Person, Transfer } from '#/types';

export const isIncoming = (transfer: Transfer, accountId: string) =>
  transfer.to_account === accountId;

/** The person on the other side of the transfer. */
export function counterparty(transfer: Transfer, accountId: string): Person {
  if (isIncoming(transfer, accountId)) {
    return { id: transfer.from_account, username: transfer.from_username };
  }
  return { id: transfer.to_account, username: transfer.to_username };
}

/** When the transfer ran. A scheduled one runs long after it was created. */
export const ranAt = (transfer: Transfer) =>
  transfer.scheduled_at ? transfer.updated_at : transfer.created_at;

const time = (date: string) => new Date(date).getTime();

/** Transfers that ran, newest first. One that failed is only its sender's business. */
export function pastTransfers(transfers: Transfer[], accountId: string): Transfer[] {
  const past = transfers.filter((transfer) => {
    if (transfer.status === 'completed') return true;
    return transfer.status === 'failed' && !isIncoming(transfer, accountId);
  });
  return past.sort((a, b) => time(ranAt(b)) - time(ranAt(a)));
}

/** Money that reached this account between two loads of the list. */
export function findArrivals(before: Transfer[], after: Transfer[], accountId: string): Transfer[] {
  const hasArrived = (transfer: Transfer) =>
    transfer.status === 'completed' && isIncoming(transfer, accountId);
  const known = new Set(before.filter(hasArrived).map((transfer) => transfer.id));
  return after.filter((transfer) => hasArrived(transfer) && !known.has(transfer.id));
}

/** Transfers this account scheduled, whatever became of them, latest date first. */
export function scheduledTransfers(transfers: Transfer[], accountId: string) {
  const scheduled = transfers.filter(
    (transfer): transfer is Transfer & { scheduled_at: string } =>
      transfer.scheduled_at !== null && !isIncoming(transfer, accountId)
  );
  return scheduled.sort((a, b) => time(b.scheduled_at) - time(a.scheduled_at));
}
