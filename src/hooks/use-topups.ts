import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { topupApi } from '#/api/client';
import { queryKeys } from '#/lib/query-keys';
import { createRequestIds } from '#/lib/request-ids';

const POLL_MS = 2000;

export function useTopups() {
  return useQuery({ queryKey: queryKeys.topups, queryFn: topupApi.list });
}

/** Asking again for the same amount returns the same unpaid top-up. The flow that owns it remounts per payment. */
export function useCreateTopup() {
  const [requestIds] = useState(createRequestIds);

  return useMutation({
    mutationFn: (amount: number) => topupApi.create(requestIds.idFor(amount), amount),
  });
}

/** Whether a paid top-up has reached the balance. Stripe tells the API, which can take a few seconds. */
export function useTopupCredited(id: string | undefined): boolean {
  const queryClient = useQueryClient();
  const { data: topup } = useQuery({
    queryKey: queryKeys.topup(id ?? ''),
    queryFn: () => topupApi.get(id ?? ''),
    enabled: id !== undefined,
    staleTime: 0,
    refetchInterval: (query) => (query.state.data?.status === 'succeeded' ? false : POLL_MS),
  });
  const credited = topup?.status === 'succeeded';

  useEffect(() => {
    if (!credited) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.account });
    queryClient.invalidateQueries({ queryKey: queryKeys.topups });
  }, [credited, queryClient]);

  return credited;
}
