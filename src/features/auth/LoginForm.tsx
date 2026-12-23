import { useNavigate, Link } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import { loginSchema } from '#/lib/schemas';
import { useLogin } from '#/hooks/use-auth';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { Button } from '#/components/ui/button';
import { Mail, Lock } from 'lucide-react';
import axios from 'axios';
import { AuthFormField } from './AuthFormField';

export function LoginForm() {
  const navigate = useNavigate();
  const login = useLogin();
  const isOnline = useOnlineStatus();

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onBlur: loginSchema,
      onChange: () => {
        if (login.error) login.reset();
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      try {
        await login.mutateAsync(value);
        navigate({ to: '/dashboard' });
      } catch {
        // Error is handled by mutation state
      }
    },
  });

  return (
    <div>
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Welcome back</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Sign in to your Topr wallet.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        {/* Email Address */}
        <form.Field
          name="email"
          children={(field) => (
            <AuthFormField
              label="Email"
              field={field}
              icon={Mail}
              type="email"
              placeholder="you@example.com"
            />
          )}
        />

        {/* Password */}
        <form.Field
          name="password"
          children={(field) => (
            <AuthFormField
              label="Password"
              field={field}
              icon={Lock}
              type="password"
              placeholder="••••••••"
            />
          )}
        />

        {login.error && (
          <p role="alert" className="text-sm text-destructive">
            {getAuthErrorMessage(login.error)}
          </p>
        )}

        {/* Submit */}
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              variant="brand"
              size="lg"
              disabled={login.isPending || isSubmitting || !canSubmit || !isOnline}
              className="w-full"
            >
              {login.isPending || isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          )}
        />
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Topr?{' '}
        <Link
          to="/register"
          onMouseDown={(e) => {
            e.preventDefault();
            navigate({ to: '/register' });
          }}
          className="font-medium underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

function getAuthErrorMessage(error: unknown) {
  if (!error) return null;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    switch (status) {
      case 401:
      case 403:
        return 'Incorrect email or password. Please try again.';
      case 400:
        return 'Please check your details and try again.';
      case 429:
        return 'Too many attempts. Please wait a moment and try again.';
      default:
        if (status && status >= 500) {
          return 'Server issue right now. Please try again shortly.';
        }
        if (!status) {
          return 'Network error. Please check your connection and try again.';
        }
    }

    const data = error.response?.data;
    if (typeof data === 'string' && data.toLowerCase().includes('invalid')) {
      return 'Incorrect email or password. Please try again.';
    }
  }

  return 'Something went wrong while signing in. Please try again.';
}
