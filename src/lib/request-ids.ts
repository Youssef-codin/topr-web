import { uuidv7 } from './uuid';

/**
 * Ids for requests that move money. Retrying the same request reuses its id, so a retry after a lost
 * answer cannot pay twice. A different request, or one after `finish`, gets a new id.
 */
export function createRequestIds() {
  let last: { request: string; id: string } | null = null;

  return {
    idFor(body: unknown): string {
      const request = JSON.stringify(body);
      if (last?.request !== request) last = { request, id: uuidv7() };
      return last.id;
    },
    finish() {
      last = null;
    },
  };
}
