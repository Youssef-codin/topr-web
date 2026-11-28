import { useNavigate, Link } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import axios from 'axios';
import { registerSchema } from '#/lib/schemas';
import { useRegister } from '#/hooks/use-auth';
import { useOnlineStatus } from '#/hooks/use-online-status';
import { Button } from '#/components/ui/button';
import { Mail, Lock, User } from 'lucide-react';
import { AuthFormField } from './AuthFormField';

export function RegisterForm() {
  const navigate = useNavigate();
  const register = useRegister();
  const isOnline = useOnlineStatus();
  const authErrorMessage = getAuthErrorMessage(register.error);

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      full_name: '',
    },
    validators: {
      onBlur: registerSchema,
      onChange: () => {
        if (register.error) register.reset();
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      try {
        await register.mutateAsync({
          email: value.email,
          password: value.password,
          full_name: value.full_name,
        });
        navigate({ to: '/dashboard' });
      } catch {
        // Error is rendered from mutation state.
      }
    },
  });

  return (
    <div>
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Create your account</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        A name, an email and a password. That&apos;s it.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        {/* Full Name */}
        <form.Field
          name="full_name"
          children={(field) => (
            <AuthFormField label="Full name" field={field} icon={User} placeholder="Youssef Hany" />
          )}
        />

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

        {/* Confirm password */}
        <form.Field
          name="confirmPassword"
          children={(field) => (
            <AuthFormField
              label="Confirm password"
              field={field}
              icon={Lock}
              type="password"
              placeholder="••••••••"
            />
          )}
        />

        {authErrorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {authErrorMessage}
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
              disabled={register.isPending || isSubmitting || !canSubmit || !isOnline}
              className="w-full"
            >
              {register.isPending || isSubmitting ? 'Creating account…' : 'Create account'}
            </Button>
          )}
        />
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/login"
          onMouseDown={(e) => {
            e.preventDefault();
            navigate({ to: '/login' });
          }}
          className="font-medium underline underline-offset-4"
        >
          Sign in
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
      case 409:
        return 'An account with this email already exists.';
      case 400:
      case 422:
        return 'Please review your details and try again.';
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
    if (typeof data === 'string' && data.toLowerCase().includes('exists')) {
      return 'An account with this email already exists.';
    }
  }

  return 'Something went wrong while creating your account. Please try again.';
}
