import { MoneyRow } from '#/components/MoneyRow';
import { StatusPill } from '#/components/StatusPill';
import { UserAvatar } from '#/components/UserAvatar';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';
import { useJustArrived } from '#/store/arrivals-store';
import type { ActivityItem } from '#/types/dashboard';

export function TransactionRow({ item }: { item: ActivityItem }) {
  const incoming = item.amountInPiastres > 0;
  const isNew = useJustArrived(item.id);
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
      incoming={incoming && !item.failed}
      failed={item.failed}
      isNew={isNew}
      badge={item.failed && <StatusPill tone="negative">Failed</StatusPill>}
    />
  );
}
