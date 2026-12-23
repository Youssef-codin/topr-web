import { cn } from '#/lib/utils';

/** The Topr wordmark: the name followed by a round dot in the accent colour. */
export function ToprLogo({ className }: { className?: string }) {
  return (
    <span className={cn('text-2xl leading-none font-extrabold tracking-[-0.055em]', className)}>
      topr
      <span
        aria-hidden="true"
        className="ml-[0.09em] inline-block size-[0.23em] rounded-full bg-brand"
      />
    </span>
  );
}
