import { ListSkeleton } from '#/components/ListSkeleton';
import { ToprLogo } from '#/components/ToprLogo';
import { Skeleton } from '#/components/ui/skeleton';
import { DashboardSkeleton } from '#/features/dashboard/DashboardSkeleton';
import { PaymentsSkeleton } from '#/features/payments/PaymentsSkeleton';

function PageSkeleton() {
  const { pathname } = window.location;
  if (pathname.startsWith('/dashboard')) return <DashboardSkeleton />;
  if (pathname.startsWith('/payments')) return <PaymentsSkeleton />;
  return <ListSkeleton />;
}

/** The signed-in app before the session and account are known. Works outside the router. */
export function AppSkeleton() {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-8">
        <ToprLogo />
        <Skeleton className="hidden h-9 w-80 rounded-full md:block" />
        <Skeleton className="size-10 rounded-full" />
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-8 md:pt-10 md:pb-16">
        <PageSkeleton />
      </main>
    </div>
  );
}
