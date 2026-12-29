import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { SendMoneyModal } from '#/features/dashboard/SendMoneyModal';
import { useAccount } from '#/hooks/use-account';
import { DepositModal } from './DepositModal';
import { WalletTab } from './WalletTab';
import { TransfersTab } from './TransfersTab';
import { ScheduledTab } from './ScheduledTab';
import { ScheduleMoneyModal } from './ScheduleMoneyModal';
import { cn } from '#/lib/utils';

type TabId = 'wallet' | 'transfers' | 'scheduled';

const TABS: { id: TabId; label: string; path: string }[] = [
  { id: 'wallet', label: 'Wallet', path: '/payments/' },
  { id: 'transfers', label: 'Transfers', path: '/payments/transfers' },
  { id: 'scheduled', label: 'Scheduled', path: '/payments/scheduled' },
];

interface PaymentsPageProps {
  activeTab?: TabId;
}

export function PaymentsPage({ activeTab = 'wallet' }: PaymentsPageProps) {
  const navigate = useNavigate();
  const [depositOpen, setDepositOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const { data: account } = useAccount();

  const handleTabClick = (tab: TabId) => {
    const target = TABS.find((t) => t.id === tab);
    if (target) {
      navigate({ to: target.path as any });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl font-bold tracking-[-0.05em] sm:text-7xl">Payments</h1>

        <nav
          aria-label="Payment sections"
          className="flex w-full gap-1 rounded-full bg-background p-1.5 sm:w-auto"
        >
          {TABS.map(({ id, label }) => {
            const active = id === activeTab;
            return (
              <button
                type="button"
                key={id}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleTabClick(id)}
                className={cn(
                  'flex-1 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <div>
        {activeTab === 'wallet' && <WalletTab onDeposit={() => setDepositOpen(true)} />}
        {activeTab === 'transfers' && <TransfersTab onNewTransfer={() => setSendOpen(true)} />}
        {activeTab === 'scheduled' && <ScheduledTab onNewSchedule={() => setScheduleOpen(true)} />}
      </div>

      {/* Modals */}
      <DepositModal isOpen={depositOpen} onClose={() => setDepositOpen(false)} />
      <SendMoneyModal
        isOpen={sendOpen}
        onClose={() => setSendOpen(false)}
        balanceInPiastres={account?.balance ?? 0}
      />
      <ScheduleMoneyModal
        isOpen={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        balanceInPiastres={account?.balance ?? 0}
      />
    </div>
  );
}
