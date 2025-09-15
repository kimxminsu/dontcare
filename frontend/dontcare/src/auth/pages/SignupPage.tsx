import { SignupForm } from '@/auth/components/signup/SignupForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export const SignupPage = () => {
  return (
    <main className="relative h-screen overflow-y-auto bg-black text-white">
      <AuthBackground />
      <div className="relative isolate min-h-screen">
        <div className="relative z-10 flex min-h-screen items-start justify-center p-6 pb-6 pt-12 md:pt-16">
          <SignupForm />
        </div>
      </div>
    </main>
  );
};
