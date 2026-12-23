import { formatCurrency } from '#/lib/formatters';
import type { IMonthSummary } from '#/types/dashboard';

interface MonthSummaryProps {
  summary: IMonthSummary;
}

export function MonthSummary({ summary }: MonthSummaryProps) {
  const sent = Math.abs(summary.totalSentInPiastres);
  const received = summary.totalReceivedInPiastres;
  const max = Math.max(sent, received, 1);
  const rows = [
    { label: 'Money in', value: received, bar: 'bg-brand' },
    { label: 'Money out', value: sent, bar: 'bg-primary' },
  ];

  return (
    <section className="rounded-3xl bg-background p-6">
      <h2 className="text-2xl font-bold tracking-tight">This month</h2>
      <dl className="mt-5 space-y-5">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatCurrency(row.value)}
              <span
                aria-hidden="true"
                className={`mt-2 block h-3 rounded-full ${row.bar}`}
                style={{ width: `${Math.max(4, (row.value / max) * 100)}%` }}
              />
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">{summary.transactionsCount} transactions</p>
    </section>
  );
}
