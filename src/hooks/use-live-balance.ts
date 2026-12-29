import { useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '#/lib/query-keys';
import { accountQuery } from './use-account';
import { useRecentlyActive } from './use-recently-active';

const CHECK_EVERY_MS = 15_000;
// Constant checks would keep the database from going to sleep, which is what it bills for.
const STOP_AFTER_IDLE_MS = 2 * 60_000;
const FRESH_MS = 5_000;

/** Keeps the balance current while the page is in use, and reloads the transfers when it changes. */
export function useLiveBalance() {
  const queryClient = useQueryClient();
  const isActive = useRecentlyActive(STOP_AFTER_IDLE_MS);
  const { data: account } = useQuery({
    ...accountQuery,
    refetchInterval: isActive ? CHECK_EVERY_MS : false,
    refetchOnWindowFocus: 'always',
  });
  const balance = account?.balance;

  const checkNow = useCallback(() => {
    const checkedAt = queryClient.getQueryState(queryKeys.account)?.dataUpdatedAt ?? 0;
    if (Date.now() - checkedAt < FRESH_MS) return;
    queryClient.refetchQueries({ queryKey: queryKeys.account }, { cancelRefetch: false });
  }, [queryClient]);

  // React Query notices a tab being shown, but not a click into a window that was visible all along.
  useEffect(() => {
    window.addEventListener('focus', checkNow);
    return () => window.removeEventListener('focus', checkNow);
  }, [checkNow]);

  useEffect(() => {
    if (isActive) checkNow();
  }, [isActive, checkNow]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new balance is what makes the transfers old.
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.transfers }, { cancelRefetch: false });
  }, [balance, queryClient]);
}
