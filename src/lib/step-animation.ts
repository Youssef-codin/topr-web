export type StepDirection = 'fwd' | 'back';

/** Classes that slide a step in from the side it comes from. */
export function stepAnimation(direction: StepDirection): string {
  return direction === 'fwd'
    ? 'animate-in fade-in-0 slide-in-from-right-8 duration-300'
    : 'animate-in fade-in-0 slide-in-from-left-8 duration-300';
}
