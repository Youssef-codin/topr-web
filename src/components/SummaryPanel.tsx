import { Skeleton } from '#/components/ui/skeleton';

interface SummaryPanelProps {
  label: string;
  value: string;
  detail: string;
  isLoading?: boolean;
  children: React.ReactNode;
}

/** Headline figure and main action at the top of each payments tab. */
export function SummaryPanel({ label, value, detail, isLoading, children }: SummaryPanelProps) {
  return (
    <section className="flex flex-col items-start gap-5 rounded-3xl bg-background p-6 lg:sticky lg:top-24">
      <div>
        <h2 className="text-sm text-muted-foreground">{label}</h2>
        {isLoading ? (
          <>
            <Skeleton className="mt-2 h-8 w-48" />
            <Skeleton className="mt-3.5 mb-0.5 h-4 w-32" />
          </>
        ) : (
          <>
            <p className="mt-1 text-4xl font-bold tracking-[-0.04em] break-all tabular-nums">
              {value}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
          </>
        )}
      </div>
      {children}
    </section>
  );
}
