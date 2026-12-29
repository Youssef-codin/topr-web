import type { ReactNode } from 'react';
import { TopNav } from '#/features/dashboard/TopNav';
import { IncomingMoney } from './IncomingMoney';
import { OfflineBanner } from './OfflineBanner';

export function Layout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopNav />
      <OfflineBanner />
      <IncomingMoney />
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-8 md:pt-10 md:pb-16">
        {children}
      </main>
    </div>
  );
}
