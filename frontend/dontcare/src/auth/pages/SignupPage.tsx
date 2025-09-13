import { SignupForm } from '@/auth/components/signup/SignupForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export const SignupPage = () => {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="relative isolate min-h-screen">
        <AuthBackground />
        <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
          <SignupForm />
        </div>
      </div>
    </main>
  );
};
