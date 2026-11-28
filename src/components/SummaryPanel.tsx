interface SummaryPanelProps {
  label: string;
  value: string;
  detail: string;
  children: React.ReactNode;
}

/** Headline figure and main action at the top of each payments tab. */
export function SummaryPanel({ label, value, detail, children }: SummaryPanelProps) {
  return (
    <section className="flex flex-col items-start gap-5 rounded-3xl bg-background p-6 lg:sticky lg:top-24">
      <div>
        <h2 className="text-sm text-muted-foreground">{label}</h2>
        <p className="mt-1 text-4xl font-bold tracking-[-0.04em] break-all tabular-nums">{value}</p>
        <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
      </div>
      {children}
    </section>
  );
}
