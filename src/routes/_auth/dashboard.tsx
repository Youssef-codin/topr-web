import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { BalanceHero } from '#/features/dashboard/BalanceHero';
import { DashboardSkeleton, TransfersSkeleton } from '#/features/dashboard/DashboardSkeleton';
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
import type { Person, Transfer } from '#/types';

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

  if (!account) return <DashboardSkeleton />;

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

      {transfers ? (
        <TransfersOverview transfers={transfers} accountId={account.id} onSend={openSend} />
      ) : (
        <TransfersSkeleton />
      )}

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

interface TransfersOverviewProps {
  transfers: Transfer[];
  accountId: string;
  onSend: (person: Person | null) => void;
}

function TransfersOverview({ transfers, accountId, onSend }: TransfersOverviewProps) {
  const activity = transformTransfersToActivity(transfers, accountId);
  const monthSummary = computeMonthSummary(transfers, accountId);
  const people = getRecentRecipients(transfers, accountId);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <QuickSend people={people} onPick={onSend} onNew={() => onSend(null)} />
        <RecentActivity items={activity} totalCount={activity.length} onSend={() => onSend(null)} />
      </div>
      <div className="lg:sticky lg:top-24">
        <MonthSummary summary={monthSummary} />
      </div>
    </div>
  );
}
