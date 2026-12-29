export const queryKeys = {
  account: ['account'] as const,
  accountSearch: (username: string) => ['accounts', 'search', username] as const,
  transfers: ['transfers'] as const,
  topups: ['topups'] as const,
  topup: (id: string) => ['topup', id] as const,
};
