import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { ToprCard } from '#/components/ToprCard';
import { ToprLogo } from '#/components/ToprLogo';

/** Split screen for sign in and sign up: form on the left, card art on wide screens. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <Link
          to="/"
          aria-label="Back to landing page"
          className="group inline-flex w-fit items-center gap-2"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
          <ToprLogo />
        </Link>
        <div className="m-auto w-full max-w-sm py-10">{children}</div>
      </main>
      <aside className="m-3 hidden flex-col items-center justify-center gap-10 rounded-3xl bg-canvas p-12 lg:flex">
        <ToprCard holder="Your name here" className="max-w-sm -rotate-6" />
        <p className="max-w-xs text-center text-2xl font-semibold tracking-tight text-balance">
          Send it, schedule it, see where it went.
        </p>
      </aside>
    </div>
  );
}
