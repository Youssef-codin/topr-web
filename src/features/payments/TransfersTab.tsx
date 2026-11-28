import { useState } from 'react';
import { ArrowLeftRight, ArrowUp } from 'lucide-react';
import { DayGroups } from '#/components/DayGroups';
import { EmptyState } from '#/components/EmptyState';
import { ListSkeleton } from '#/components/LoadingSpinner';
import { MoneyRow } from '#/components/MoneyRow';
import { Pagination } from '#/components/Pagination';
import { SummaryPanel } from '#/components/SummaryPanel';
import { TabLayout } from '#/components/TabLayout';
import { StatusPill } from '#/components/StatusPill';
import { UserAvatar } from '#/components/UserAvatar';
import { Button } from '#/components/ui/button';
import { useTransfers } from '#/hooks/use-transfers';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';

interface TransfersTabProps {
  onNewTransfer: () => void;
}

const STATUS_TONE = { completed: 'positive', pending: 'warning', failed: 'negative' } as const;

const PAGE_SIZE = 10;

export function TransfersTab({ onNewTransfer }: TransfersTabProps) {
  const [page, setPage] = useState(1);
  const { data: transfers = [], isLoading } = useTransfers();

  const totalSent = transfers
    .filter((t) => t.direction === 'debit' && t.status === 'completed')
    .reduce((s, t) => s + t.amount_in_piastres, 0);

  const totalPages = Math.ceil(transfers.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedTransfers = [...transfers]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <TabLayout
      summary={
        <SummaryPanel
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
            getDate={(t) => t.created_at}
            renderItem={(t) => {
              const isDebit = t.direction === 'debit';
              const name = isDebit ? t.to_user.full_name : t.from_user.full_name;
              const walletRef = (isDebit ? t.to_wallet_id : t.from_wallet_id).slice(0, 8);
              return (
                <MoneyRow
                  key={t.id}
                  leading={<UserAvatar name={name} />}
                  title={name}
                  subtitle={`${formatTime(t.created_at)} · ••••${walletRef}`}
                  amount={`${isDebit ? '-' : '+'} ${formatCurrency(t.amount_in_piastres)}`}
                  incoming={!isDebit && t.status !== 'failed'}
                  failed={t.status === 'failed'}
                  badge={
                    t.status !== 'completed' && (
                      <StatusPill tone={STATUS_TONE[t.status]}>{t.status}</StatusPill>
                    )
                  }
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
