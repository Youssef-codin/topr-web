import type { Person, Transfer } from '#/types';
import { counterparty, isIncoming } from './transfers';

/** The last few people money was sent to, newest first. */
export function getRecentRecipients(transfers: Transfer[], accountId: string, limit = 5): Person[] {
  const seen = new Set<string>();
  const recipients: Person[] = [];
  for (const transfer of transfers) {
    if (isIncoming(transfer, accountId) || seen.has(transfer.to_account)) continue;
    seen.add(transfer.to_account);
    recipients.push(counterparty(transfer, accountId));
    if (recipients.length === limit) break;
  }
  return recipients;
}
