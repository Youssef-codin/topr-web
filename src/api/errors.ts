import { isAxiosError } from 'axios';

/** Topr answers `{ error }` and portl's gateway `{ message }`. */
interface ErrorBody {
  error?: string;
  message?: string;
}

const NO_ACCOUNT = 'open an account first';

function errorBody(error: unknown): ErrorBody {
  if (!isAxiosError<ErrorBody>(error)) return {};
  return error.response?.data ?? {};
}

export function isNoAccount(error: unknown): boolean {
  return errorBody(error).error === NO_ACCOUNT;
}

/** A 403 from the gateway itself: the user has not opened Topr in portl. */
export function isProductNotOpened(error: unknown): boolean {
  const isForbidden = isAxiosError(error) && error.response?.status === 403;
  return isForbidden && errorBody(error).error === undefined;
}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof InsufficientFundsError) return error.message;
  if (!isAxiosError(error)) return fallback;
  if (!error.response) return 'Network error. Please check your connection and try again.';

  const { status } = error.response;
  if (status === 429) return 'Too many requests. Please wait a minute and try again.';
  const reason = errorBody(error).error;
  if (status >= 500 || !reason) return fallback;
  return `${reason[0].toUpperCase()}${reason.slice(1)}.`;
}

export class InsufficientFundsError extends Error {
  constructor() {
    super('Your balance is too low for this transfer.');
    this.name = 'InsufficientFundsError';
  }
}
