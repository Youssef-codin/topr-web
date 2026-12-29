import { useEffect, useState } from 'react';
import { ArrowUp, CalendarClock, Plus } from 'lucide-react';
import { PaperBackdrop } from '#/components/PaperBackdrop';
import { RollingNumber } from '#/components/RollingNumber';
import { ToprCard } from '#/components/ToprCard';
import { Button } from '#/components/ui/button';
import { cn } from '#/lib/utils';

interface BalanceHeroProps {
  balanceInPiastres: number;
  holder?: string;
  /** Holds the old balance while a dialog covers it, so the change is seen when it closes. */
  isCovered: boolean;
  onSend: () => void;
  onDeposit: () => void;
  onSchedule: () => void;
}

const quietButton = 'bg-white/10 text-white hover:bg-white/18';

export function BalanceHero({
  balanceInPiastres,
  holder,
  isCovered,
  onSend,
  onDeposit,
  onSchedule,
}: BalanceHeroProps) {
  const [shownBalance, setShownBalance] = useState(balanceInPiastres);

  const [glowCount, setGlowCount] = useState(0);

  useEffect(() => {
    if (isCovered || balanceInPiastres === shownBalance) return;
    if (balanceInPiastres > shownBalance) setGlowCount((count) => count + 1);
    setShownBalance(balanceInPiastres);
  }, [balanceInPiastres, shownBalance, isCovered]);

  const [integer, decimal] = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(shownBalance / 100)
    .split('.');

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#1c1c1f] text-white">
      <PaperBackdrop />
      {glowCount > 0 && (
        <span
          // A new key plays it again.
          key={glowCount}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-money-glow bg-[radial-gradient(circle_at_50%_35%,var(--brand),transparent_65%)] md:bg-[radial-gradient(circle_at_25%_40%,var(--brand),transparent_55%)]"
        />
      )}

      <div className="relative grid items-center gap-8 px-6 py-12 sm:px-10 md:min-h-80 md:grid-cols-[1fr_auto]">
        <div className="text-center md:text-left">
          <p className="text-5xl leading-none font-bold tracking-[-0.045em] tabular-nums sm:text-7xl">
            <span className="mr-3">EGP</span>
            <RollingNumber value={integer} />
            <span className="text-2xl sm:text-3xl">
              <RollingNumber value={`.${decimal}`} />
            </span>
          </p>
          <p className="mt-3 text-white/55">Current balance</p>

          <div className="mt-8 flex flex-wrap justify-center gap-2 md:justify-start">
            <Button
              type="button"
              size="lg"
              variant="brand"
              className="max-sm:px-5"
              onClick={onSend}
            >
              <ArrowUp />
              Send
            </Button>
            <Button
              type="button"
              size="lg"
              className={cn(quietButton, 'max-sm:px-5')}
              onClick={onDeposit}
            >
              <Plus />
              Add money
            </Button>
            <Button
              type="button"
              size="lg"
              className={cn(quietButton, 'max-md:hidden')}
              onClick={onSchedule}
            >
              <CalendarClock />
              Schedule
            </Button>
          </div>
        </div>

        <ToprCard holder={holder} className="hidden w-64 -rotate-3 lg:block lg:w-72" />
      </div>
    </section>
  );
}
