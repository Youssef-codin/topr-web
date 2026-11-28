import { createFileRoute } from '@tanstack/react-router';
import { AuthShell } from '#/features/auth/AuthShell';
import { LoginForm } from '#/features/auth/LoginForm';

export const Route = createFileRoute('/_public/login')({
  component: Login,
});

function Login() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
