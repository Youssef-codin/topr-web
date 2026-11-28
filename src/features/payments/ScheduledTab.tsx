import { useState } from 'react';
import { CalendarClock, Plus, X } from 'lucide-react';
import { EmptyState } from '#/components/EmptyState';
import { ListSkeleton } from '#/components/LoadingSpinner';
import { MoneyRow } from '#/components/MoneyRow';
import { Pagination } from '#/components/Pagination';
import { SummaryPanel } from '#/components/SummaryPanel';
import { TabLayout } from '#/components/TabLayout';
import { StatusPill } from '#/components/StatusPill';
import { Button } from '#/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '#/components/ui/dialog';
import { useScheduledTransfers, useCancelScheduled } from '#/hooks/use-scheduled';
import { useTransfers } from '#/hooks/use-transfers';
import { formatCurrency } from '#/lib/formatters';
import { formatTime } from '#/lib/time';
import { customToast } from '#/lib/toast';
import type { ScheduledTransfer, Transfer } from '#/types';
import type { TransferNote } from '#/types/dashboard';

interface ScheduledTabProps {
  onNewSchedule: () => void;
}

interface EnrichedScheduled extends ScheduledTransfer {
  transfer?: Transfer;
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

type ScheduleStatus = 'upcoming' | 'sent' | 'failed' | 'cancelled';

function deriveStatus(item: EnrichedScheduled): ScheduleStatus {
  if (item.deleted_at) return 'cancelled';
  if (item.executed_at) {
    return item.transfer?.status === 'failed' ? 'failed' : 'sent';
  }
  return 'upcoming';
}

const STATUS_TONE = {
  upcoming: 'info',
  sent: 'positive',
  failed: 'negative',
  cancelled: 'neutral',
} as const;

function ScheduledRow({ item, onCancel }: { item: EnrichedScheduled; onCancel: () => void }) {
  const t = item.transfer;
  const counterparty = t
    ? t.direction === 'debit'
      ? t.to_user.full_name
      : t.from_user.full_name
    : 'Unknown recipient';

  const note = t?.note as TransferNote | undefined;
  const subtitle = note ? NOTE_LABELS[note] : 'Scheduled transfer';
  const status = deriveStatus(item);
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
      title={counterparty}
      subtitle={`${formatTime(item.scheduled_at)} · ${subtitle}`}
      amount={t && formatCurrency(t.amount_in_piastres)}
      badge={<StatusPill tone={STATUS_TONE[status]}>{status}</StatusPill>}
      action={
        status === 'upcoming' && (
          <Button type="button" variant="ghost" size="icon-sm" onClick={onCancel}>
            <X />
            <span className="sr-only">Cancel scheduled transfer to {counterparty}</span>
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
  const { data: scheduled = [], isLoading } = useScheduledTransfers();
  const { data: transfers = [] } = useTransfers();

  const scheduledList = scheduled ?? [];
  const transfersList = transfers ?? [];
  const cancelScheduled = useCancelScheduled();

  const handleCancelConfirm = () => {
    if (!confirmId) return;
    cancelScheduled.mutate(confirmId, {
      onSuccess: () => {
        customToast.success('Transfer cancelled', {
          description: 'The scheduled transfer has been removed.',
        });
      },
      onError: () => {
        customToast.error("Couldn't cancel", {
          description: 'Something went wrong. Please try again.',
        });
      },
      onSettled: () => setConfirmId(null),
    });
  };

  const enriched: EnrichedScheduled[] = scheduledList.map((s) => ({
    ...s,
    transfer: transfersList.find((t) => t.id === s.transfer_id),
  }));

  const active = enriched.filter((s) => !s.executed_at && !s.deleted_at);

  const totalPages = Math.ceil(enriched.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedItems = [...enriched]
    .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime())
    .slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <>
      <TabLayout
        summary={
          <SummaryPanel
            label="Upcoming transfers"
            value={String(active.length)}
            detail={`${scheduledList.length} scheduled in total`}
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
        ) : enriched.length === 0 ? (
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
