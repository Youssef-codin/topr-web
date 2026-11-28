import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { ShieldCheck } from 'lucide-react';
import { ToprCard } from '#/components/ToprCard';
import { ToprLogo } from '#/components/ToprLogo';
import { UserAvatar } from '#/components/UserAvatar';
import { Button } from '#/components/ui/button';
import { useLogin } from '#/hooks/use-auth';
import { useAuthStore } from '#/store/auth-store';

export const Route = createFileRoute('/_public/_index')({
  component: LandingPage,
});

const GITHUB_URL = 'https://github.com/Youssef-codin/NexusPayApp';
const container = 'mx-auto w-full max-w-5xl px-5 sm:px-8';
const sectionTitle = 'text-5xl font-bold tracking-[-0.045em] sm:text-7xl';

function LandingPage() {
  return (
    <div className="overflow-x-clip bg-canvas">
      <NavBar />
      <main>
        <Hero />
        <Account />
        <CardSection />
        <Steps />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}

function NavBar() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md">
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <Link to="/" aria-label="Topr home" className="flex items-center gap-2">
          <ToprLogo />
        </Link>
        <nav className="flex items-center gap-1">
          {isAuthenticated ? (
            <Button asChild size="sm">
              <Link to="/dashboard">Open wallet</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Get started</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function DemoLoginButton() {
  const login = useLogin();
  const navigate = useNavigate();

  async function handleClick() {
    try {
      await login.mutateAsync({ email: 'rich@gmail.com', password: 'password' });
      navigate({ to: '/dashboard' });
    } catch {
      // Error is shown from mutation state.
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        type="button"
        size="lg"
        variant="outline"
        onClick={handleClick}
        disabled={login.isPending}
      >
        {login.isPending ? 'Signing in…' : 'Try the demo'}
      </Button>
      {login.isError && (
        <p role="alert" className="text-sm text-destructive">
          The demo is unavailable right now.
        </p>
      )}
    </div>
  );
}

function Actions() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-3">
      <Button asChild size="lg" variant="brand">
        <Link to="/register">Get started</Link>
      </Button>
      <DemoLoginButton />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 text-center sm:pt-24">
      <div className={`${container} relative`}>
        <h1 className="text-5xl leading-[1.02] font-bold tracking-[-0.05em] sm:text-7xl">
          Send it now.
          <br />
          Or right on time.
        </h1>
        <p className="mx-auto mt-5 mb-8 max-w-md text-lg text-muted-foreground sm:text-xl">
          One wallet to <b className="text-foreground">add</b>,{' '}
          <b className="text-foreground">send</b> and <b className="text-foreground">schedule</b>{' '}
          money.
        </p>
        <Actions />
        <div className="relative mx-auto mt-16 max-w-md">
          {/* A soft shadow on the "floor", so the card looks like it rests there. */}
          <div
            aria-hidden="true"
            className="absolute -bottom-9 left-1/2 h-7 w-[85%] -translate-x-1/2 rounded-[50%] bg-black/18 blur-xl"
          />
          <ToprCard holder="Youssef Hany" className="relative" />
        </div>
      </div>
    </section>
  );
}

const SAMPLE_MOMENTS = [
  { name: 'Omar Fathy', note: 'Sent you money', amount: '+ EGP 350' },
  { name: 'Sara Kamal', note: 'Got money from you', amount: '- EGP 122.90' },
  { name: 'Ahmed Hassan', note: 'Scheduled for the 1st', amount: '- EGP 1,200' },
];

function Account() {
  return (
    <section className={`${container} py-6`}>
      <div className="grid items-center gap-10 rounded-3xl bg-background p-8 sm:p-14 md:grid-cols-2">
        <h2 className={sectionTitle}>Money moves with your people.</h2>
        <ul className="space-y-3">
          {SAMPLE_MOMENTS.map((moment) => (
            <li
              key={moment.name}
              className="flex items-center gap-3 rounded-full bg-canvas p-3 pr-5"
            >
              <UserAvatar name={moment.name} className="bg-background" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{moment.name}</span>
                <span className="block truncate text-sm text-muted-foreground">{moment.note}</span>
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums">{moment.amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CardSection() {
  return (
    <section className={`${container} py-20`}>
      <div className="grid items-center gap-12 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-14 md:grid-cols-2">
        <ToprCard flat holder="Youssef Hany" className="-rotate-6" />
        <div>
          <h2 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
            Top up with the card you have.
          </h2>
          <p className="mt-4 text-lg text-white/70">
            Visa, Mastercard or Amex through Stripe. The 2.9% + EGP 9 fee is shown before you pay.
          </p>
          <p className="mt-5 flex items-start gap-2 text-sm font-medium">
            <ShieldCheck className="size-5 shrink-0 text-white" />
            Card details go to Stripe and never touch Topr's servers.
          </p>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: 'Open your account in a minute',
    body: 'A name, an email and a password. No branch visit and no paperwork.',
  },
  {
    title: 'Add money',
    body: 'Pay with a test card through Stripe, including 3-D Secure. Your balance updates when the payment is confirmed.',
  },
  {
    title: 'Send it, or schedule it',
    body: 'Find anyone on Topr by name. Send instantly, or pick a date and time and let it go on its own.',
  },
];

function Steps() {
  return (
    <section className={`${container} py-20`}>
      <ol className="mx-auto max-w-xl">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative flex gap-6 pb-12 last:pb-0">
            {i < STEPS.length - 1 && (
              <span className="absolute top-10 bottom-0 left-5 w-0.5 bg-border" />
            )}
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
              {i + 1}
            </span>
            <div className="pt-1">
              <h3 className="text-2xl font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CallToAction() {
  return (
    <section className={`${container} py-24 text-center`}>
      <h2 className={`${sectionTitle} mb-8`}>Get on Topr.</h2>
      <Actions />
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div
        className={`${container} flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground`}
      >
        <ToprLogo className="text-foreground" />
        <p>A portfolio project built in Cairo. Not a real bank.</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          GitHub
        </a>
      </div>
    </footer>
  );
}
