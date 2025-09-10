import { Button } from '@/shared/components/ui/button';
import { EmailInput } from '@/auth/components/inputs/EmailInput';
import { EmailVerificationInput } from '@/auth/components/inputs/EmailVerificationInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.uiTexts';
import type { PasswordResetStep1Props } from '@/auth/types/auth.types';

export const PasswordResetStep1 = ({
  form,
  onSubmit,
  isLoading,
  error,
  onClearError,
}: PasswordResetStep1Props) => {
  const handleSubmit = form.handleSubmit(onSubmit);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <EmailInput
        {...form.register('email')}
        error={form.formState.errors.email}
        disabled={isLoading}
        onChange={() => onClearError()}
      />

      <EmailVerificationInput
        {...form.register('emailVerification')}
        error={form.formState.errors.emailVerification}
        disabled={isLoading}
        onChange={() => onClearError()}
      />

      {error && (
        <div
          className="rounded-md bg-destructive/15 p-3 text-sm text-destructive forced-colors:border forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]"
          role="alert"
          aria-live="polite"
          id="error-message"
        >
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || !form.formState.isValid}
          aria-describedby={error ? 'error-message' : undefined}
        >
          {isLoading
            ? AUTH_UI_TEXTS.EMAIL_VERIFICATION_BUTTON_LOADING
            : AUTH_UI_TEXTS.EMAIL_VERIFICATION_BUTTON}
        </Button>
      </div>
    </form>
  );
};
