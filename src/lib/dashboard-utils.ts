import type { Transfer } from '#/types';
import type { ActivityItem, IMonthSummary } from '#/types/dashboard';
import { counterparty, isIncoming, pastTransfers, ranAt } from './transfers';

export function transformTransfersToActivity(
  transfers: Transfer[],
  accountId: string
): ActivityItem[] {
  return pastTransfers(transfers, accountId).map((transfer) => ({
    id: transfer.id,
    name: counterparty(transfer, accountId).username,
    amountInPiastres: isIncoming(transfer, accountId) ? transfer.amount : -transfer.amount,
    failed: transfer.status === 'failed',
    note: transfer.note,
    occurredAt: ranAt(transfer),
  }));
}

export function computeMonthSummary(transfers: Transfer[], accountId: string): IMonthSummary {
  const now = new Date();
  let sent = 0;
  let received = 0;
  let count = 0;
  for (const transfer of transfers) {
    const date = new Date(ranAt(transfer));
    const isThisMonth =
      date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    if (transfer.status !== 'completed' || !isThisMonth) continue;
    count += 1;
    if (isIncoming(transfer, accountId)) received += transfer.amount;
    else sent += transfer.amount;
  }
  return { totalSentInPiastres: sent, totalReceivedInPiastres: received, transactionsCount: count };
}
