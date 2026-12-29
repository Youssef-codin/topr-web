import { createFileRoute, useRouterState } from '@tanstack/react-router';
import { PaymentsPage, tabForPath } from '#/features/payments/PaymentsPage';

/** Every tab renders here, so the page stays mounted when the tab changes. */
export const Route = createFileRoute('/_auth/payments')({
  component: Payments,
});

function Payments() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return <PaymentsPage activeTab={tabForPath(pathname)} />;
}
