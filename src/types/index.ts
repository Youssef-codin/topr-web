/** Amounts are whole piastres. */
export interface Account {
  id: string;
  username: string;
  balance: number;
  created_at: string;
}

/** Someone on Topr who can be paid. `id` is their account id. */
export interface Person {
  id: string;
  username: string;
}

export interface Transfer {
  id: string;
  from_account: string;
  from_username: string;
  to_account: string;
  to_username: string;
  amount: number;
  note: string | null;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  /** Null for a transfer that was sent right away. */
  scheduled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewTransfer {
  to: string;
  amount: number;
  note?: string;
  scheduled_at?: string;
}

export interface Topup {
  id: string;
  amount: number;
  status: 'pending' | 'processing' | 'succeeded' | 'canceled' | 'expired';
  created_at: string;
}

export interface CreatedTopup extends Topup {
  /** Missing once the top-up can no longer be paid. */
  client_secret?: string;
}

export interface Page<T> {
  items: T[];
  next_cursor: string | null;
}
