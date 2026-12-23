import { MoneyRow } from '#/components/MoneyRow';
import { StatusPill } from '#/components/StatusPill';
import { UserAvatar } from '#/components/UserAvatar';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';
import type { ActivityItem } from '#/types/dashboard';

export function TransactionRow({ item }: { item: ActivityItem }) {
  const incoming = item.amountInPiastres > 0;
  const time = formatTime(item.occurredAt);

  return (
    <MoneyRow
      leading={<UserAvatar name={item.name} />}
      title={item.name}
      subtitle={
        item.note ? (
          <>
            {time} · <span className="capitalize">{item.note}</span>
          </>
        ) : (
          time
        )
      }
      amount={`${incoming ? '+' : '-'} ${formatCurrency(Math.abs(item.amountInPiastres))}`}
      incoming={incoming && item.status !== 'failed'}
      failed={item.status === 'failed'}
      badge={
        item.status === 'pending' ? (
          <StatusPill tone="warning">Pending</StatusPill>
        ) : item.status === 'failed' ? (
          <StatusPill tone="negative">Failed</StatusPill>
        ) : null
      }
    />
  );
}
