import { SignupForm } from '@/auth/components/signup/SignupForm';
import { SignupResetModal } from '@/auth/components/signup/SignupResetModal';
import { useSignup } from '@/auth/hooks/useSignup';

export const SignupPage = () => {
  const signup = useSignup();

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignupForm />
      <SignupResetModal
        open={signup.showResetModal}
        errorType={signup.getModalErrorType()}
        onReset={signup.resetForm}
      />
    </div>
  );
};
