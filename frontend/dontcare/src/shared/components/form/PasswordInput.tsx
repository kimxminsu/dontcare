import { forwardRef } from 'react';
import type { FieldError } from 'react-hook-form';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

interface PasswordInputProps extends React.ComponentProps<'input'> {
  error?: FieldError;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ error, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label htmlFor="password">비밀번호</Label>
        <Input id="password" type="password" placeholder="********" ref={ref} {...props} />
        {error && <p className="text-sm font-medium text-destructive">{error.message}</p>}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
