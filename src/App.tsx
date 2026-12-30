import { useState, useEffect } from 'react';
import { setupGlobalErrorHandlers } from './lib/global-error-handler';
import { resetDemoIfAsked } from './api/demo';
import { refreshSession } from './api/portl';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { AppSkeleton } from './components/AppSkeleton';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Toaster } from './components/ui/sonner';
import { ServiceDownNotice } from './components/ServiceDownNotice';

// Flip to true to replace the whole app with a notice while the backend is off.
const BACKEND_DOWN = false;

/** The demo is reset before anything loads, so the old balance is never shown. */
async function startSession(): Promise<void> {
  await refreshSession();
  await resetDemoIfAsked();
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
    },
  },
});

const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export function App() {
  if (BACKEND_DOWN) return <ServiceDownNotice />;
  return <LiveApp />;
}

function LiveApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => setupGlobalErrorHandlers(), []);

  useEffect(() => {
    startSession().then(() => setReady(true));
  }, []);

  if (!ready) {
    const isLandingPage = window.location.pathname === '/';
    return isLandingPage ? <LoadingSpinner /> : <AppSkeleton />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" />
    </QueryClientProvider>
  );
}
