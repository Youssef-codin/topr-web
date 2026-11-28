import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/transfers/$transferId')({
  component: TransferDetailPage,
});

function TransferDetailPage() {
  Route.useParams();
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Transfer details</h1>
    </div>
  );
}
