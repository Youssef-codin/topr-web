import type { AnyFieldApi } from '@tanstack/react-form';
import { Input } from '#/components/ui/input';
import type { LucideIcon } from 'lucide-react';

interface AuthFormFieldProps {
  label: string;
  field: AnyFieldApi;
  icon: LucideIcon;
  type?: string;
  placeholder?: string;
  rightElement?: React.ReactNode;
}

export function AuthFormField({
  label,
  field,
  icon: Icon,
  type = 'text',
  placeholder,
  rightElement,
}: AuthFormFieldProps) {
  const hasError =
    field.state.meta.isTouched && field.state.meta.errors && field.state.meta.errors.length > 0;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={field.name} className="text-sm font-medium">
          {label}
        </label>
        {rightElement}
      </div>

      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={field.name}
          name={field.name}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          type={type}
          aria-invalid={hasError}
          className="pl-11"
          placeholder={placeholder}
        />
      </div>

      {hasError && (
        <p role="alert" className="mt-1.5 text-sm text-destructive">
          {field.state.meta.errors
            .map((e) =>
              typeof e === 'object' && e !== null && 'message' in e ? String(e.message) : String(e)
            )
            .join(', ')}
        </p>
      )}
    </div>
  );
}
