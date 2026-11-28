export function DetailList({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border rounded-2xl bg-secondary px-4">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-4 py-3 text-sm">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="min-w-0 truncate text-right font-medium tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
