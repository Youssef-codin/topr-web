import { cn } from '#/lib/utils';

interface MoneyRowProps {
  leading: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
  amount?: string;
  incoming?: boolean;
  failed?: boolean;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}

/** One line of money activity. Money coming in is shown in green. */
export function MoneyRow({
  leading,
  title,
  subtitle,
  amount,
  incoming,
  failed,
  badge,
  action,
}: MoneyRowProps) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{title}</p>
        <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {amount && (
          <span
            className={cn(
              'font-semibold tabular-nums',
              incoming && 'text-positive',
              failed && 'text-muted-foreground line-through'
            )}
          >
            {amount}
          </span>
        )}
        {badge}
      </div>
      {action}
    </li>
  );
}
