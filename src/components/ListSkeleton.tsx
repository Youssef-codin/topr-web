import { Skeleton } from '#/components/ui/skeleton';

/** Stands in for a day heading and its money rows, at the same sizes. */
export function ListSkeleton({ count = 4 }: { count?: number }) {
  const rows = Array.from({ length: count }, (_, index) => index);

  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div className="mb-1.5 border-b pb-2">
        <Skeleton className="my-0.5 h-4 w-20" />
      </div>
      {rows.map((row) => (
        <div key={row} className="flex items-center gap-3 py-2.5">
          <Skeleton className="size-11 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
