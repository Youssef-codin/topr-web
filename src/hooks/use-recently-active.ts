import { useEffect, useState } from 'react';

const INTERACTIONS = ['pointerdown', 'keydown', 'scroll', 'focus'] as const;

/** False once the user has not touched the page for `idleMs`, true again as soon as they do. */
export function useRecentlyActive(idleMs: number): boolean {
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout>;

    function markActive() {
      setIsActive(true);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIsActive(false), idleMs);
    }

    markActive();
    for (const name of INTERACTIONS) window.addEventListener(name, markActive, { passive: true });
    return () => {
      clearTimeout(idleTimer);
      for (const name of INTERACTIONS) window.removeEventListener(name, markActive);
    };
  }, [idleMs]);

  return isActive;
}
