import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { SlidingPill } from '#/components/SlidingPill';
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

export function tabForPath(pathname: string): TabId {
  const tab = TABS.find(({ id }) => pathname.endsWith(`/${id}`));
  return tab?.id ?? 'wallet';
}

/** Slides the new tab in from the side the pill is moving towards. */
function tabAnimation(from: TabId, to: TabId): string {
  const fromIndex = TABS.findIndex(({ id }) => id === from);
  const toIndex = TABS.findIndex(({ id }) => id === to);
  const side = toIndex > fromIndex ? 'slide-in-from-right-4' : 'slide-in-from-left-4';
  return `animate-in fade-in-0 duration-250 ease-out ${side}`;
}

interface PaymentsPageProps {
  activeTab: TabId;
}

export function PaymentsPage({ activeTab }: PaymentsPageProps) {
  const navigate = useNavigate();
  const [depositOpen, setDepositOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const { data: account } = useAccount();

  // Empty at first, so only a tab change animates and not opening the page.
  const [shown, setShown] = useState({ tab: activeTab, animation: '' });
  if (shown.tab !== activeTab) {
    setShown({ tab: activeTab, animation: tabAnimation(shown.tab, activeTab) });
  }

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
          className="relative flex w-full gap-1 rounded-full bg-background p-1.5 sm:w-auto"
        >
          <SlidingPill activeKey={activeTab} />
          {TABS.map(({ id, label }) => {
            const active = id === activeTab;
            return (
              <button
                type="button"
                key={id}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleTabClick(id)}
                className={cn(
                  'relative flex-1 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200',
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      <div key={activeTab} className={shown.animation}>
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
