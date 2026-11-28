import { Link, Outlet, createRootRoute } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { ErrorFallback } from '#/components/ErrorFallback';
import { NoticeScreen } from '#/components/NoticeScreen';
import { Button } from '#/components/ui/button';

import '../styles.css';

export const Route = createRootRoute({
  component: RootComponent,
  errorComponent: RootErrorBoundary,
  notFoundComponent: RootNotFound,
});

function RootComponent() {
  return (
    <>
      <Outlet />
      <TanStackDevtools
        config={{
          position: 'bottom-right',
        }}
        plugins={[
          {
            name: 'TanStack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </>
  );
}

function RootErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  return <ErrorFallback error={error} resetError={reset} />;
}

function RootNotFound() {
  return (
    <NoticeScreen
      eyebrow="Error 404"
      title="Page not found"
      description="That page doesn't exist or has moved."
    >
      <Button asChild size="lg">
        <Link to="/dashboard">Go home</Link>
      </Button>
      <Button asChild size="lg" variant="secondary">
        <Link to="/login">Back to sign in</Link>
      </Button>
    </NoticeScreen>
  );
}
