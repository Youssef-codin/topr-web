import { useState } from 'react';
import { CreditCard, Plus } from 'lucide-react';
import { DayGroups } from '#/components/DayGroups';
import { EmptyState } from '#/components/EmptyState';
import { ListSkeleton } from '#/components/LoadingSpinner';
import { MoneyRow } from '#/components/MoneyRow';
import { Pagination } from '#/components/Pagination';
import { SummaryPanel } from '#/components/SummaryPanel';
import { TabLayout } from '#/components/TabLayout';
import { StatusPill } from '#/components/StatusPill';
import { Button } from '#/components/ui/button';
import { usePayments } from '#/hooks/use-wallet';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';

interface WalletTabProps {
  onDeposit: () => void;
}

const STATUS_TONE = { completed: 'positive', pending: 'warning', failed: 'negative' } as const;

const PAGE_SIZE = 10;

export function WalletTab({ onDeposit }: WalletTabProps) {
  const [page, setPage] = useState(1);
  const { data: payments = [], isLoading } = usePayments();

  const totalDeposited = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPages = Math.ceil(payments.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedPayments = [...payments]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <TabLayout
      summary={
        <SummaryPanel
          label="Total added"
          value={formatCurrency(totalDeposited)}
          detail={`${payments.length} top-ups, ${formatCurrency(totalPending)} pending`}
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
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No top-ups yet"
          description="Add money to your wallet and your top-up history will appear here."
        />
      ) : (
        <>
          <DayGroups
            items={paginatedPayments}
            getDate={(payment) => payment.created_at}
            renderItem={(payment) => (
              <MoneyRow
                key={payment.id}
                leading={
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <CreditCard className="size-5" />
                  </span>
                }
                title={payment.description}
                subtitle={formatTime(payment.created_at)}
                amount={`+ ${formatCurrency(payment.amount)}`}
                incoming={payment.status === 'completed'}
                failed={payment.status === 'failed'}
                badge={
                  payment.status !== 'completed' && (
                    <StatusPill tone={STATUS_TONE[payment.status]}>{payment.status}</StatusPill>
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
