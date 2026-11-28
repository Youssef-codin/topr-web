import { Skeleton } from '#/components/ui/skeleton';

export function LoadingSpinner() {
  return (
    <div role="status" className="flex min-h-[200px] items-center justify-center">
      <span className="size-9 animate-spin rounded-full border-3 border-secondary border-t-brand" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
