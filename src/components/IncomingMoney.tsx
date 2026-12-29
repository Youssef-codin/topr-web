import { useEffect, useRef } from 'react';
import { useAccount } from '#/hooks/use-account';
import { useLiveBalance } from '#/hooks/use-live-balance';
import { useTransfers } from '#/hooks/use-transfers';
import { formatCurrency } from '#/lib/formatters';
import { customToast } from '#/lib/toast';
import { findArrivals } from '#/lib/transfers';
import { useArrivalsStore } from '#/store/arrivals-store';
import type { Transfer } from '#/types';

const HIGHLIGHT_MS = 3000;
const TOAST_MS = 6000;

function announce(arrivals: Transfer[]) {
  if (arrivals.length === 1) {
    const [transfer] = arrivals;
    const amount = formatCurrency(transfer.amount);
    customToast.success(`${transfer.from_username} sent you ${amount}`, { duration: TOAST_MS });
    return;
  }
  const total = arrivals.reduce((sum, transfer) => sum + transfer.amount, 0);
  customToast.success(`You received ${formatCurrency(total)}`, {
    description: `From ${arrivals.length} transfers`,
    duration: TOAST_MS,
  });
}

/** Watches for money coming in, on every signed-in page, and says so. Renders nothing. */
export function IncomingMoney() {
  useLiveBalance();
  const { data: account } = useAccount();
  const { data: transfers } = useTransfers();
  const lastTransfers = useRef<Transfer[] | undefined>(undefined);
  const show = useArrivalsStore((state) => state.show);
  const clear = useArrivalsStore((state) => state.clear);
  const arrivedIds = useArrivalsStore((state) => state.ids);
  const accountId = account?.id;

  useEffect(() => {
    if (!accountId || !transfers) return;
    const previous = lastTransfers.current;
    lastTransfers.current = transfers;
    // The first load is history, not news.
    if (!previous) return;

    const arrivals = findArrivals(previous, transfers, accountId);
    if (arrivals.length === 0) return;
    announce(arrivals);
    show(arrivals.map((transfer) => transfer.id));
  }, [transfers, accountId, show]);

  useEffect(() => {
    if (arrivedIds.length === 0) return;
    const timer = setTimeout(clear, HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [arrivedIds, clear]);

  return null;
}
