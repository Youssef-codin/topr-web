import { useState } from 'react';
import { ArrowLeftRight, ArrowUp } from 'lucide-react';
import { DayGroups } from '#/components/DayGroups';
import { EmptyState } from '#/components/EmptyState';
import { ListSkeleton } from '#/components/ListSkeleton';
import { MoneyRow } from '#/components/MoneyRow';
import { Pagination } from '#/components/Pagination';
import { SummaryPanel } from '#/components/SummaryPanel';
import { TabLayout } from '#/components/TabLayout';
import { StatusPill } from '#/components/StatusPill';
import { UserAvatar } from '#/components/UserAvatar';
import { Button } from '#/components/ui/button';
import { useAccount } from '#/hooks/use-account';
import { useTransfers } from '#/hooks/use-transfers';
import { formatCurrency } from '#/lib/formatters';
import { counterparty, isIncoming, pastTransfers, ranAt } from '#/lib/transfers';
import { formatTime } from '#/lib/time';
import { useArrivalsStore } from '#/store/arrivals-store';

interface TransfersTabProps {
  onNewTransfer: () => void;
}

const PAGE_SIZE = 10;

export function TransfersTab({ onNewTransfer }: TransfersTabProps) {
  const [page, setPage] = useState(1);
  const { data: account } = useAccount();
  const arrivedIds = useArrivalsStore((state) => state.ids);
  const accountId = account?.id ?? '';
  const { data = [], isLoading } = useTransfers();
  const transfers = pastTransfers(data, accountId);

  const totalSent = transfers
    .filter((t) => !isIncoming(t, accountId) && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  const totalPages = Math.ceil(transfers.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedTransfers = transfers.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <TabLayout
      summary={
        <SummaryPanel
          isLoading={isLoading}
          label="Total sent"
          value={formatCurrency(totalSent)}
          detail={`${transfers.length} transfers`}
        >
          <Button
            type="button"
            variant="brand"
            size="lg"
            className="w-full"
            onClick={onNewTransfer}
          >
            <ArrowUp />
            Send money
          </Button>
        </SummaryPanel>
      }
    >
      {isLoading ? (
        <ListSkeleton />
      ) : transfers.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transfers yet"
          description="Money you send and receive will appear here."
        />
      ) : (
        <>
          <DayGroups
            items={paginatedTransfers}
            getDate={ranAt}
            renderItem={(t) => {
              const incoming = isIncoming(t, accountId);
              const person = counterparty(t, accountId);
              return (
                <MoneyRow
                  key={t.id}
                  leading={<UserAvatar name={person.username} />}
                  title={person.username}
                  subtitle={`${formatTime(ranAt(t))} · ••••${person.id.slice(-8)}`}
                  amount={`${incoming ? '+' : '-'} ${formatCurrency(t.amount)}`}
                  incoming={incoming}
                  failed={t.status === 'failed'}
                  isNew={arrivedIds.includes(t.id)}
                  badge={t.status === 'failed' && <StatusPill tone="negative">Failed</StatusPill>}
                />
              );
            }}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </TabLayout>
  );
}
