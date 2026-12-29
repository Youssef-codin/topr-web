import { useState } from 'react';
import { cn } from '#/lib/utils';

/** Slides its content open when there is some, and closed when it goes away. */
export function Reveal({ children }: { children: React.ReactNode }) {
  const isOpen = Boolean(children);
  // Kept while closing, so there is something to slide shut.
  const [shown, setShown] = useState(children);
  if (isOpen && children !== shown) setShown(children);

  function handleTransitionEnd(event: React.TransitionEvent) {
    const isOwn = event.target === event.currentTarget;
    if (isOwn && !isOpen) setShown(null);
  }

  return (
    <div
      inert={!isOpen}
      onTransitionEnd={handleTransitionEnd}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-250 ease-out',
        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      )}
    >
      <div className="min-h-0 overflow-hidden">{shown}</div>
    </div>
  );
}
