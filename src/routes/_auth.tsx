import { Outlet, createFileRoute } from '@tanstack/react-router';
import { errorMessage } from '#/api/errors';
import { ErrorFallback } from '#/components/ErrorFallback';
import { Layout } from '#/components/Layout';
import { LoadingSpinner } from '#/components/LoadingSpinner';
import { ProtectedRoute } from '#/components/ProtectedRoute';
import { AuthShell } from '#/features/auth/AuthShell';
import { OpenAccountForm } from '#/features/auth/OpenAccountForm';
import { useAccount } from '#/hooks/use-account';

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <ProtectedRoute>
      <Wallet />
    </ProtectedRoute>
  );
}

/** The pages below can count on the user having an account. */
function Wallet() {
  const { data: account, error, refetch } = useAccount();

  if (account) {
    return (
      <Layout>
        <Outlet />
      </Layout>
    );
  }
  if (account === null) {
    return (
      <AuthShell>
        <OpenAccountForm />
      </AuthShell>
    );
  }
  if (error) {
    const message = errorMessage(error, "We couldn't load your account.");
    return <ErrorFallback error={new Error(message)} resetError={() => refetch()} />;
  }
  return <LoadingSpinner />;
}
