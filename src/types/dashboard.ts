// NOTE: Valid note values for transfer categorization
// When creating a transfer, use one of these exact strings as the note
export type TransferNote =
  | 'subscription'
  | 'rent'
  | 'shopping'
  | 'food'
  | 'transport'
  | 'utilities'
  | 'entertainment'
  | 'other';

export interface ActivityItem {
  id: string;
  name: string;
  /** Negative for money sent. */
  amountInPiastres: number;
  failed: boolean;
  note: string | null;
  occurredAt: string;
}

export interface IMonthSummary {
  totalSentInPiastres: number;
  totalReceivedInPiastres: number;
  transactionsCount: number;
}
