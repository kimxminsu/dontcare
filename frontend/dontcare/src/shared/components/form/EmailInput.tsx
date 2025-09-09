import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

interface EmailInputProps extends React.ComponentProps<'input'> {
  error?: FieldError;
}

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  ({ error, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" type="email" placeholder="email@example.com" ref={ref} {...props} />
        {error && <p className="text-sm font-medium text-destructive">{error.message}</p>}
      </div>
    );
  },
);

EmailInput.displayName = 'EmailInput';
