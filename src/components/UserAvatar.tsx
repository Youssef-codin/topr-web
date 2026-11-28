import { cn } from '#/lib/utils';
import { getInitials } from '#/lib/formatters';

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold',
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
