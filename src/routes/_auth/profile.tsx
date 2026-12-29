import { createFileRoute } from '@tanstack/react-router';
import { DetailList } from '#/components/DetailList';
import { UserAvatar } from '#/components/UserAvatar';
import { useAccount } from '#/hooks/use-account';
import { formatDate } from '#/lib/formatters';

export const Route = createFileRoute('/_auth/profile')({
  component: Profile,
});

function Profile() {
  const { data: account } = useAccount();
  if (!account) return null;

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Profile</h1>
      <UserAvatar name={account.username} className="size-20 text-2xl" />
      <DetailList
        rows={[
          { label: 'Username', value: account.username },
          { label: 'On Topr since', value: formatDate(account.created_at) },
        ]}
      />
    </div>
  );
}
