import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { accountApi } from '#/api/client';
import { isNoAccount } from '#/api/errors';
import { queryKeys } from '#/lib/query-keys';
import type { Account, Person } from '#/types';

/** Null for a signed-in user who has not picked a username yet. */
async function loadAccount(): Promise<Account | null> {
  try {
    return await accountApi.me();
  } catch (error) {
    if (isNoAccount(error)) return null;
    throw error;
  }
}

export const accountQuery = queryOptions({ queryKey: queryKeys.account, queryFn: loadAccount });

export function useAccount() {
  return useQuery(accountQuery);
}

export function useOpenAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (username: string) => accountApi.open(username),
    onSuccess: (account) => queryClient.setQueryData(queryKeys.account, account),
  });
}

/** Accounts whose username starts with the query, without the user's own. */
export function useAccountSearch(query: string) {
  const username = query.trim().replace(/^@/, '').toLowerCase();
  const { data: account } = useAccount();
  const withoutMe = (people: Person[]) => people.filter((person) => person.id !== account?.id);

  return useQuery({
    queryKey: queryKeys.accountSearch(username),
    queryFn: () => accountApi.search(username),
    enabled: username.length >= 2,
    select: withoutMe,
  });
}
