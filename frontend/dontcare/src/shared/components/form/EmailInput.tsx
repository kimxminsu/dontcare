import { forwardRef, useId } from 'react';
import type { FieldError } from 'react-hook-form';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

interface EmailInputProps extends React.ComponentProps<'input'> {
  error?: FieldError;
}

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  ({ error, id: idProp, ...props }, ref) => {
    const autoId = useId();
    const id = idProp ?? `email-${autoId}`;
    const describedBy = error?.message ? `${id}-error` : undefined;
    return (
      <div className="space-y-2">
        <Label htmlFor={id}>이메일</Label>
        <Input
          id={id}
          {...props}
          type="email"
          placeholder={props.placeholder ?? 'email@example.com'}
          ref={ref}
          autoComplete="email"
          inputMode="email"
          aria-invalid={!!error}
          aria-describedby={describedBy}
        />
        {error?.message && (
          <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
            {error.message}
          </p>
        )}
      </div>
    );
  },
);

EmailInput.displayName = 'EmailInput';
