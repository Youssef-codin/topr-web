import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl bg-secondary px-6 py-12 text-center">
      <span className="mb-2 flex size-14 items-center justify-center rounded-full bg-background">
        <Icon className="size-6" />
      </span>
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
