import { expect, test } from 'vitest';
import { createRequestIds } from './request-ids';
import { uuidv7 } from './uuid';

test('uuidv7 has the version, the variant and the time', () => {
  const id = uuidv7(0x0123456789ab);
  expect(id).toMatch(/^01234567-89ab-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('a retry keeps its id; another request or a finished one does not', () => {
  const ids = createRequestIds();
  const first = ids.idFor({ to: 'bob', amount: 100 });
  expect(ids.idFor({ to: 'bob', amount: 100 })).toBe(first);
  const other = ids.idFor({ to: 'bob', amount: 200 });
  expect(other).not.toBe(first);
  ids.finish();
  expect(ids.idFor({ to: 'bob', amount: 200 })).not.toBe(other);
});
