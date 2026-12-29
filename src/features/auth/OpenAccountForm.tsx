import { useForm } from '@tanstack/react-form';
import { AtSign } from 'lucide-react';
import { errorMessage } from '#/api/errors';
import { Button } from '#/components/ui/button';
import { useOpenAccount } from '#/hooks/use-account';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { openAccountSchema } from '#/lib/schemas';
import { AuthFormField } from './AuthFormField';

/** The one thing Topr asks a new user for. Everything else about them is in portl. */
export function OpenAccountForm() {
  const openAccount = useOpenAccount();
  const isOnline = useOnlineStatus();

  const form = useForm({
    defaultValues: { username: '' },
    validators: { onBlur: openAccountSchema, onSubmit: openAccountSchema },
    // `mutate`, not `mutateAsync`: the error is shown from the mutation's state.
    onSubmit: ({ value }) => openAccount.mutate(value.username),
  });

  return (
    <div>
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Pick a username</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        People use it to find you and send you money. You can't change it later.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field
          name="username"
          children={(field) => (
            <AuthFormField label="Username" field={field} icon={AtSign} placeholder="youssef_h" />
          )}
        />

        {openAccount.error && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage(openAccount.error, "We couldn't open your account. Please try again.")}
          </p>
        )}

        <Button
          type="submit"
          variant="brand"
          size="lg"
          disabled={openAccount.isPending || !isOnline}
          className="w-full"
        >
          {openAccount.isPending ? 'Opening your account…' : 'Open my account'}
        </Button>
      </form>
    </div>
  );
}
