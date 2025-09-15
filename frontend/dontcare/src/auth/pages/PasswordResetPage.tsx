import { PasswordResetForm } from '@/auth/components/reset_password/PasswordResetForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export const PasswordResetPage = () => {
  return (
    <main className="relative h-screen overflow-y-auto bg-black text-white">
      <AuthBackground />
      <div className="relative isolate min-h-screen">
        <div className="relative z-10 flex min-h-screen items-start justify-center p-6 pb-6 pt-12 md:pt-16">
          <div className="w-full max-w-md">
            <h1 className="sr-only">Reset your password</h1>
            <PasswordResetForm />
          </div>
        </div>
      </div>
    </main>
  );
};
