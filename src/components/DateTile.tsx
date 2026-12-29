/** A small calendar page: the month on a dark strip with the day under it. */
export function DateTile({ date }: { date: Date }) {
  const month = date.toLocaleString('en-US', { month: 'short' });

  return (
    <span className="flex size-12 shrink-0 flex-col overflow-hidden rounded-xl border bg-background text-center">
      <span className="bg-primary py-0.5 text-[0.6875rem] leading-3.5 font-semibold text-primary-foreground">
        {month}
      </span>
      <span className="flex flex-1 items-center justify-center text-lg leading-none font-bold tabular-nums">
        {date.getDate()}
      </span>
    </span>
  );
}
