import { useEffect, useLayoutEffect, useRef } from 'react';

function placeOverActiveItem(pill: HTMLElement, animate: boolean) {
  const active = pill.parentElement?.querySelector<HTMLElement>('[aria-current="page"]');
  if (!active) {
    pill.style.opacity = '0';
    return;
  }
  const wasVisible = pill.style.opacity === '1';
  pill.style.transition = animate && wasVisible ? '' : 'none';
  pill.style.opacity = '1';
  pill.style.width = `${active.offsetWidth}px`;
  pill.style.height = `${active.offsetHeight}px`;
  pill.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
}

/**
 * The dark pill behind the current tab. Goes inside a `relative` nav, before its items, and glides to
 * whichever item has `aria-current="page"`. The items need `relative` to sit above it.
 */
export function SlidingPill({ activeKey }: { activeKey: string }) {
  const pillRef = useRef<HTMLSpanElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new active item is what moves the pill.
  useLayoutEffect(() => {
    if (pillRef.current) placeOverActiveItem(pillRef.current, true);
  }, [activeKey]);

  useEffect(() => {
    const pill = pillRef.current;
    if (!pill?.parentElement) return;
    let lastWidth = pill.parentElement.offsetWidth;
    const observer = new ResizeObserver(([entry]) => {
      const width = (entry.target as HTMLElement).offsetWidth;
      if (width === lastWidth) return;
      lastWidth = width;
      placeOverActiveItem(pill, false);
    });
    observer.observe(pill.parentElement);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={pillRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 rounded-full bg-primary opacity-0 transition-[transform,width] duration-300 ease-[cubic-bezier(0.3,1.15,0.5,1)]"
    />
  );
}
