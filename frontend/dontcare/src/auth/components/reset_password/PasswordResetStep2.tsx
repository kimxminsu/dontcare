import { Button } from '@/shared/components/ui/button';
import { PasswordInput } from '@/auth/components/shared/PasswordInput';
import { ConfirmPasswordInput } from '@/auth/components/shared/ConfirmPasswordInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { PasswordResetStep2Props } from '@/auth/types/auth.types';

export const PasswordResetStep2 = ({
  form,
  onSubmit,
  onBack,
  onResendVerificationCode,
  email,
  isLoading,
  isVerificationCodeLoading,
  error,
  onClearError,
}: PasswordResetStep2Props) => {
  const handleSubmit = form.handleSubmit(onSubmit);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PasswordInput
        {...form.register('password')}
        error={form.formState.errors.password}
        disabled={isLoading}
        onChange={(e) => {
          form.register('password').onChange(e);
          onClearError();
        }}
      />
      <ConfirmPasswordInput
        {...form.register('confirmPassword')}
        error={form.formState.errors.confirmPassword}
        disabled={isLoading}
        onChange={(e) => {
          form.register('confirmPassword').onChange(e);
          onClearError();
        }}
      />

      {error && (
        <div
          className="rounded-md bg-destructive/15 p-3 text-sm text-destructive forced-colors:border forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]"
          role="alert"
          id="error-message"
        >
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Button type="submit" className="w-full" disabled={isLoading || !form.formState.isValid}>
          {isLoading
            ? AUTH_UI_TEXTS.PASSWORD_RESET_BUTTON_LOADING
            : AUTH_UI_TEXTS.PASSWORD_RESET_BUTTON}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onBack}
          disabled={isLoading}
        >
          {AUTH_UI_TEXTS.BACK_TO_PREVIOUS_STEP_BUTTON}
        </Button>
      </div>

      {email && (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {AUTH_UI_TEXTS.EMAIL_VERIFICATION_SENT_MESSAGE.replace('{email}', email)}
          </p>
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={onResendVerificationCode}
            disabled={isVerificationCodeLoading}
            className="text-xs"
          >
            {isVerificationCodeLoading
              ? AUTH_UI_TEXTS.EMAIL_VERIFICATION_RESEND_BUTTON_LOADING
              : AUTH_UI_TEXTS.EMAIL_VERIFICATION_RESEND_BUTTON}
          </Button>
        </div>
      )}
    </form>
  );
};
