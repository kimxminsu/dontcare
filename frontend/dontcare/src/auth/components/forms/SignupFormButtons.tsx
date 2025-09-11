import { Button } from '@/shared/components/ui/button';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';
import type { SignupFormButtonsProps } from '@/auth/types/signup.types';

export const SignupFormButtons = ({
  isCompleting,
  isAnySignupRequestPending,
  canCompleteSignup,
  isEmailValid,
}: SignupFormButtonsProps) => {
  return (
    <div className="mt-6">
      <Button
        type="submit"
        className="w-full"
        disabled={!canCompleteSignup(isEmailValid) || isCompleting || isAnySignupRequestPending}
      >
        {isCompleting || isAnySignupRequestPending
          ? AUTH_UI_TEXTS.SIGNUP_BUTTON_LOADING
          : AUTH_UI_TEXTS.SIGNUP_BUTTON}
      </Button>
    </div>
  );
};
