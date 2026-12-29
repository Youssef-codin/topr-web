import { useState } from 'react';
import { CreditCard, Plus } from 'lucide-react';
import { DayGroups } from '#/components/DayGroups';
import { EmptyState } from '#/components/EmptyState';
import { ListSkeleton } from '#/components/ListSkeleton';
import { MoneyRow } from '#/components/MoneyRow';
import { Pagination } from '#/components/Pagination';
import { SummaryPanel } from '#/components/SummaryPanel';
import { TabLayout } from '#/components/TabLayout';
import { StatusPill } from '#/components/StatusPill';
import { Button } from '#/components/ui/button';
import { useTopups } from '#/hooks/use-topups';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';

interface WalletTabProps {
  onDeposit: () => void;
}

const STATUS_TONE = {
  succeeded: 'positive',
  processing: 'warning',
  pending: 'warning',
  canceled: 'neutral',
  expired: 'neutral',
} as const;

const PAGE_SIZE = 10;

export function WalletTab({ onDeposit }: WalletTabProps) {
  const [page, setPage] = useState(1);
  const { data: topups = [], isLoading } = useTopups();

  const totalDeposited = topups
    .filter((t) => t.status === 'succeeded')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPending = topups
    .filter((t) => t.status === 'pending' || t.status === 'processing')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPages = Math.ceil(topups.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedTopups = topups.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <TabLayout
      summary={
        <SummaryPanel
          isLoading={isLoading}
          label="Total added"
          value={formatCurrency(totalDeposited)}
          detail={`${topups.length} top-ups, ${formatCurrency(totalPending)} pending`}
        >
          <Button type="button" variant="brand" size="lg" className="w-full" onClick={onDeposit}>
            <Plus />
            Add money
          </Button>
        </SummaryPanel>
      }
    >
      {isLoading ? (
        <ListSkeleton />
      ) : topups.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No top-ups yet"
          description="Add money to your wallet and your top-up history will appear here."
        />
      ) : (
        <>
          <DayGroups
            items={paginatedTopups}
            getDate={(topup) => topup.created_at}
            renderItem={(topup) => (
              <MoneyRow
                key={topup.id}
                leading={
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <CreditCard className="size-5" />
                  </span>
                }
                title="Card top-up"
                subtitle={formatTime(topup.created_at)}
                amount={`+ ${formatCurrency(topup.amount)}`}
                incoming={topup.status === 'succeeded'}
                failed={topup.status === 'canceled' || topup.status === 'expired'}
                badge={
                  topup.status !== 'succeeded' && (
                    <StatusPill tone={STATUS_TONE[topup.status]}>{topup.status}</StatusPill>
                  )
                }
              />
            )}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </TabLayout>
  );
}
