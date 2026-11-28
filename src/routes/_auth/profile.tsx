import { createFileRoute } from '@tanstack/react-router';
import { DetailList } from '#/components/DetailList';
import { UserAvatar } from '#/components/UserAvatar';
import { useAuthStore } from '#/store/auth-store';

export const Route = createFileRoute('/_auth/profile')({
  component: Profile,
});

function Profile() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Profile</h1>
      {user ? (
        <>
          <UserAvatar name={user.full_name} className="size-20 text-2xl" />
          <DetailList
            rows={[
              { label: 'Full name', value: user.full_name },
              { label: 'Email', value: user.email },
            ]}
          />
        </>
      ) : (
        <p className="text-muted-foreground">No user data available.</p>
      )}
    </div>
  );
}
