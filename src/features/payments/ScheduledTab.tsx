import { useState } from 'react';
import { CalendarClock, Plus, X } from 'lucide-react';
import { errorMessage } from '#/api/errors';
import { EmptyState } from '#/components/EmptyState';
import { ListSkeleton } from '#/components/LoadingSpinner';
import { MoneyRow } from '#/components/MoneyRow';
import { Pagination } from '#/components/Pagination';
import { SummaryPanel } from '#/components/SummaryPanel';
import { TabLayout } from '#/components/TabLayout';
import { StatusPill } from '#/components/StatusPill';
import { Button } from '#/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '#/components/ui/dialog';
import { useAccount } from '#/hooks/use-account';
import { useCancelScheduled, useTransfers } from '#/hooks/use-transfers';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';
import { scheduledTransfers } from '#/lib/transfers';
import { customToast } from '#/lib/toast';
import type { Transfer } from '#/types';
import type { TransferNote } from '#/types/dashboard';

interface ScheduledTabProps {
  onNewSchedule: () => void;
}

const NOTE_LABELS: Record<TransferNote, string> = {
  subscription: 'Recurring subscription',
  rent: 'Monthly rent',
  food: 'Food & dining',
  transport: 'Transport',
  shopping: 'Shopping',
  utilities: 'Utilities',
  entertainment: 'Entertainment',
  other: 'Scheduled transfer',
};

const STATUS_LABEL = {
  pending: 'upcoming',
  completed: 'sent',
  failed: 'failed',
  cancelled: 'cancelled',
} as const;

const STATUS_TONE = {
  pending: 'info',
  completed: 'positive',
  failed: 'negative',
  cancelled: 'neutral',
} as const;

interface ScheduledRowProps {
  item: Transfer & { scheduled_at: string };
  onCancel: () => void;
}

function ScheduledRow({ item, onCancel }: ScheduledRowProps) {
  const note = item.note as TransferNote | null;
  const subtitle = (note && NOTE_LABELS[note]) || 'Scheduled transfer';
  const date = new Date(item.scheduled_at);

  return (
    <MoneyRow
      leading={
        <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-secondary leading-none">
          <span className="text-xs font-medium">
            {date.toLocaleString('en-US', { month: 'short' })}
          </span>
          <span className="mt-1 text-xl font-bold tabular-nums">{date.getDate()}</span>
        </span>
      }
      title={item.to_username}
      subtitle={`${formatTime(item.scheduled_at)} · ${subtitle}`}
      amount={formatCurrency(item.amount)}
      badge={<StatusPill tone={STATUS_TONE[item.status]}>{STATUS_LABEL[item.status]}</StatusPill>}
      action={
        item.status === 'pending' && (
          <Button type="button" variant="ghost" size="icon-sm" onClick={onCancel}>
            <X />
            <span className="sr-only">Cancel scheduled transfer to {item.to_username}</span>
          </Button>
        )
      }
    />
  );
}

const PAGE_SIZE = 10;

export function ScheduledTab({ onNewSchedule }: ScheduledTabProps) {
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { data: account } = useAccount();
  const { data: transfers = [], isLoading } = useTransfers();
  const scheduled = scheduledTransfers(transfers, account?.id ?? '');
  const cancelScheduled = useCancelScheduled();

  const handleCancelConfirm = () => {
    if (!confirmId) return;
    cancelScheduled.mutate(confirmId, {
      onSuccess: () => {
        customToast.success('Transfer cancelled', {
          description: 'The scheduled transfer has been removed.',
        });
      },
      onError: (error) => {
        customToast.error("Couldn't cancel", {
          description: errorMessage(error, 'Something went wrong. Please try again.'),
        });
      },
      onSettled: () => setConfirmId(null),
    });
  };

  const upcoming = scheduled.filter((transfer) => transfer.status === 'pending');

  const totalPages = Math.ceil(scheduled.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedItems = scheduled.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <>
      <TabLayout
        summary={
          <SummaryPanel
            label="Upcoming transfers"
            value={String(upcoming.length)}
            detail={`${scheduled.length} scheduled in total`}
          >
            <Button
              type="button"
              variant="brand"
              size="lg"
              className="w-full"
              onClick={onNewSchedule}
            >
              <Plus />
              New schedule
            </Button>
          </SummaryPanel>
        }
      >
        {isLoading ? (
          <ListSkeleton />
        ) : scheduled.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="Nothing scheduled"
            description="Pick a date and Topr sends the money for you."
          />
        ) : (
          <>
            <ul>
              {paginatedItems.map((item) => (
                <ScheduledRow key={item.id} item={item} onCancel={() => setConfirmId(item.id)} />
              ))}
            </ul>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </TabLayout>

      <Dialog open={!!confirmId} onOpenChange={(open) => !open && setConfirmId(null)}>
        <DialogContent showCloseButton={false} className="rounded-3xl p-6">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            Cancel this transfer?
          </DialogTitle>
          <DialogDescription>It will be removed and won't be sent.</DialogDescription>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <Button type="button" variant="secondary" onClick={() => setConfirmId(null)}>
              Keep it
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleCancelConfirm}
              disabled={cancelScheduled.isPending}
            >
              {cancelScheduled.isPending ? 'Cancelling…' : 'Cancel transfer'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
