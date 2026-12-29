import { useCallback, useLayoutEffect, useRef } from 'react';

const TIMING = { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };

/** Returns a ref for an element that glides to its new height each time `step` changes. */
export function useSmoothHeight(step: string) {
  const elementRef = useRef<HTMLElement | null>(null);
  const lastHeight = useRef<number | null>(null);

  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    // Radix attaches the same element again on every render. Only a new one starts afresh.
    if (element !== elementRef.current) lastHeight.current = null;
    elementRef.current = element;
    const observer = new ResizeObserver(() => {
      lastHeight.current = element.offsetHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new step is what changes the height.
  useLayoutEffect(() => {
    const element = elementRef.current;
    const from = lastHeight.current;
    if (!element?.isConnected || from === null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    for (const animation of element.getAnimations()) {
      if (animation.id === 'smooth-height') animation.cancel();
    }
    const to = element.offsetHeight;
    if (to === from) return;

    const keyframes = [{ height: `${from}px` }, { height: `${to}px` }];
    element.animate(keyframes, { ...TIMING, id: 'smooth-height' });
    // Without this the content's scrollbar flashes while the dialog is still growing.
    const body = element.querySelector('[data-flow-body]');
    body?.animate([{ overflowY: 'hidden' }, { overflowY: 'hidden' }], TIMING);
  }, [step]);

  return ref;
}
