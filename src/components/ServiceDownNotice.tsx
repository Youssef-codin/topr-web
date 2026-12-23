import { ExternalLinkIcon } from 'lucide-react';
import { ToprCard } from '#/components/ToprCard';
import { ToprLogo } from '#/components/ToprLogo';
import { UserAvatar } from '#/components/UserAvatar';
import { Button } from '#/components/ui/button';
import '../styles.css';

export const GITHUB_URL = 'https://github.com/Youssef-codin/topr-web';

/** Replaces the whole app while the backend is off. */
export function ServiceDownNotice() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-canvas">
      <header className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8">
        <ToprLogo />
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-14 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div className="text-center lg:text-left">
          <p className="font-medium text-muted-foreground">503 · Funds not found</p>
          <h1 className="mt-3 text-5xl leading-[1.02] font-bold tracking-[-0.05em] sm:text-7xl">
            AWS pulled the plug
          </h1>
          <p className="mx-auto mt-5 max-w-md text-lg text-muted-foreground lg:mx-0">
            The free tier ran dry and Jeff wants his money. Ironic for a payments app, I know.{' '}
            <b className="text-foreground">We'll be back soon</b>, and the code's still up for grabs
            in the meantime.
          </p>
          <Button asChild size="lg" variant="brand" className="mt-8">
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              Take me to GitHub
              <ExternalLinkIcon />
            </a>
          </Button>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <ToprCard holder="Insufficient Funds" />
          <div className="relative mx-auto -mt-3 flex w-[88%] items-center gap-3 rounded-full bg-background p-3 pr-5 shadow-[0_16px_32px_-12px_rgba(0,0,0,0.3)]">
            <UserAvatar name="Jeff" className="bg-canvas" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">Jeff</span>
              <span className="block truncate text-sm text-muted-foreground">
                Requested money from you
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-destructive">Declined</span>
          </div>
        </div>
      </main>
    </div>
  );
}
