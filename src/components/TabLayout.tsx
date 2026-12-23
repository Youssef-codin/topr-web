/** Summary on the side, history in a white panel. */
export function TabLayout({
  summary,
  children,
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[20rem_1fr]">
      {summary}
      <div className="min-w-0 rounded-3xl bg-background p-5 sm:p-7">{children}</div>
    </div>
  );
}
