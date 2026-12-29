import { ListSkeleton } from '#/components/ListSkeleton';
import { Skeleton } from '#/components/ui/skeleton';

const PEOPLE = [1, 2, 3];
const TOTALS = ['Money in', 'Money out'];

function BalanceSkeleton() {
  return (
    <section className="rounded-3xl bg-[#1c1c1f] px-6 py-12 sm:px-10 md:flex md:min-h-80 md:items-center">
      <div className="flex flex-col items-center md:items-start">
        <Skeleton className="h-12 w-64 rounded-xl bg-white/10 sm:h-18 sm:w-96" />
        <Skeleton className="mt-4 h-4 w-32 bg-white/10" />
        <div className="mt-9 flex flex-wrap justify-center gap-2">
          <Skeleton className="h-12 w-28 rounded-full bg-white/10" />
          <Skeleton className="h-12 w-40 rounded-full bg-white/10" />
          <Skeleton className="h-12 w-36 rounded-full bg-white/10 max-md:hidden" />
        </div>
      </div>
    </section>
  );
}

/** Everything under the balance, which needs the transfers. */
export function TransfersSkeleton() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <section>
          <h2 className="mb-3 text-2xl font-bold tracking-tight">Send again</h2>
          <div className="flex gap-3 pb-1">
            {PEOPLE.map((person) => (
              <div key={person} className="flex w-18 flex-col items-center gap-2">
                <Skeleton className="size-16 rounded-full" />
                <Skeleton className="my-1 h-3 w-10" />
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-3xl bg-background p-5 sm:p-7">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">Activity</h2>
          <ListSkeleton count={5} />
        </section>
      </div>
      <section className="rounded-3xl bg-background p-6">
        <h2 className="text-2xl font-bold tracking-tight">This month</h2>
        <div className="mt-5 space-y-5">
          {TOTALS.map((label) => (
            <div key={label}>
              <p className="text-sm text-muted-foreground">{label}</p>
              <Skeleton className="my-1 h-6 w-36" />
              <Skeleton className="mt-2 h-3 rounded-full" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-7 h-4 w-28" />
      </section>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <BalanceSkeleton />
      <TransfersSkeleton />
    </div>
  );
}
