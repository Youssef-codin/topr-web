import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth/transfers')({
  component: Transfers,
});

function Transfers() {
  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Transfers</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div></div>
        <div></div>
      </div>
    </div>
  );
}
