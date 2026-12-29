import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { transferApi } from '#/api/client';
import { InsufficientFundsError } from '#/api/errors';
import { queryKeys } from '#/lib/query-keys';
import { createRequestIds } from '#/lib/request-ids';
import type { NewTransfer } from '#/types';

export function useTransfers() {
  return useQuery({ queryKey: queryKeys.transfers, queryFn: transferApi.list });
}

/** Sends a transfer now, or stores it for later if it has `scheduled_at`. */
export function useSendMoney() {
  const queryClient = useQueryClient();
  const [requestIds] = useState(createRequestIds);

  return useMutation({
    mutationFn: async (transfer: NewTransfer) => {
      const id = requestIds.idFor(transfer);
      const result = await transferApi.create(id, transfer);
      // Its outcome is stored, and asking again under this id would only repeat it.
      requestIds.finish();
      if (result.status === 'failed') throw new InsufficientFundsError();
      return result;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.transfers });
      queryClient.invalidateQueries({ queryKey: queryKeys.account });
    },
  });
}

export function useCancelScheduled() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transferApi.cancel,
    // Also after an error: the transfer may have just been sent.
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.transfers }),
  });
}
