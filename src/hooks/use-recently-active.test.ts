// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useRecentlyActive } from './use-recently-active';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const press = () => act(() => window.dispatchEvent(new Event('keydown')));

test('goes idle after the time without interaction, and wakes on the next one', () => {
  const { result } = renderHook(() => useRecentlyActive(1000));
  expect(result.current).toBe(true);

  wait(900);
  press();
  wait(900);
  expect(result.current).toBe(true);

  wait(100);
  expect(result.current).toBe(false);

  press();
  expect(result.current).toBe(true);
});
