import { useEffect } from 'react';
import { refreshSession, signInUrl } from '#/api/portl';
import { useAuthStore } from '#/store/auth-store';
import { LoadingSpinner } from './LoadingSpinner';
import { NoticeScreen } from './NoticeScreen';
import { Button } from './ui/button';

/** Sends anyone who is not signed in to portl, which sends them back to this page. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (status !== 'signed-out') return;
    const { pathname, search } = window.location;
    window.location.replace(signInUrl(pathname + search));
  }, [status]);

  if (status === 'signed-out') return <LoadingSpinner />;
  if (status === 'unavailable') {
    return (
      <NoticeScreen
        eyebrow="Sign-in unavailable"
        title="We can't reach your account"
        description="Check your connection, or wait a minute and try again."
      >
        <Button type="button" size="lg" onClick={() => refreshSession()}>
          Try again
        </Button>
      </NoticeScreen>
    );
  }
  return <>{children}</>;
}
