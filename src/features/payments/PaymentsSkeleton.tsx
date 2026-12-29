import { ListSkeleton } from '#/components/ListSkeleton';
import { TabLayout } from '#/components/TabLayout';
import { Skeleton } from '#/components/ui/skeleton';

export function PaymentsSkeleton() {
  const summary = (
    <section className="rounded-3xl bg-background p-6">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-8 w-48" />
      <Skeleton className="mt-4 h-4 w-32" />
      <Skeleton className="mt-6 h-12 rounded-full" />
    </section>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl font-bold tracking-[-0.05em] sm:text-7xl">Payments</h1>
        <Skeleton className="h-13 w-full rounded-full bg-background sm:w-80" />
      </div>
      <TabLayout summary={summary}>
        <ListSkeleton />
      </TabLayout>
    </div>
  );
}
