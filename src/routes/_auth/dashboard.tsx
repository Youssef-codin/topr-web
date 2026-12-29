import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ListSkeleton } from '#/components/LoadingSpinner';
import { BalanceHero } from '#/features/dashboard/BalanceHero';
import { MonthSummary } from '#/features/dashboard/MonthSummary';
import { QuickSend } from '#/features/dashboard/QuickSend';
import { RecentActivity } from '#/features/dashboard/RecentActivity';
import { SendMoneyModal } from '#/features/dashboard/SendMoneyModal';
import { DepositModal } from '#/features/payments/DepositModal';
import { ScheduleMoneyModal } from '#/features/payments/ScheduleMoneyModal';
import { useTransfers } from '#/hooks/use-transfers';
import { useAccount } from '#/hooks/use-account';
import { computeMonthSummary, transformTransfersToActivity } from '#/lib/dashboard-utils';
import { getRecentRecipients } from '#/lib/recent-recipients';
import type { Person } from '#/types';

export const Route = createFileRoute('/_auth/dashboard')({
  component: Dashboard,
});

function Dashboard() {
  const [sendOpen, setSendOpen] = useState(false);
  const [sendTo, setSendTo] = useState<Person | null>(null);
  const [depositOpen, setDepositOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const { data: account } = useAccount();
  const { data: transfers } = useTransfers();

  if (!account || !transfers) {
    return <ListSkeleton count={5} />;
  }

  const activity = transformTransfersToActivity(transfers, account.id);
  const monthSummary = computeMonthSummary(transfers, account.id);

  function openSend(person: Person | null) {
    setSendTo(person);
    setSendOpen(true);
  }

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Home</h1>
      <BalanceHero
        balanceInPiastres={account.balance}
        holder={account.username}
        isCovered={sendOpen || depositOpen || scheduleOpen}
        onSend={() => openSend(null)}
        onDeposit={() => setDepositOpen(true)}
        onSchedule={() => setScheduleOpen(true)}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <QuickSend
            people={getRecentRecipients(transfers, account.id)}
            onPick={openSend}
            onNew={() => openSend(null)}
          />
          <RecentActivity
            items={activity}
            totalCount={activity.length}
            onSend={() => openSend(null)}
          />
        </div>
        <div className="lg:sticky lg:top-24">
          <MonthSummary summary={monthSummary} />
        </div>
      </div>

      <SendMoneyModal
        isOpen={sendOpen}
        onClose={() => setSendOpen(false)}
        balanceInPiastres={account.balance}
        initialRecipient={sendTo}
      />
      <ScheduleMoneyModal
        isOpen={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        balanceInPiastres={account.balance}
      />
      <DepositModal isOpen={depositOpen} onClose={() => setDepositOpen(false)} />
    </div>
  );
}
