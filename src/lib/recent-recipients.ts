import type { Transfer, UserSearchResult } from '#/types';

/** The last few people money was sent to, newest first. */
export function getRecentRecipients(transfers: Transfer[], limit = 5): UserSearchResult[] {
  const seen = new Set<string>();
  const results: UserSearchResult[] = [];
  const newestFirst = [...transfers].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  for (const t of newestFirst) {
    if (t.direction !== 'debit' || seen.has(t.to_wallet_id)) continue;
    seen.add(t.to_wallet_id);
    results.push({ id: t.to_wallet_id, wallet_id: t.to_wallet_id, full_name: t.to_user.full_name });
    if (results.length === limit) break;
  }
  return results;
}
