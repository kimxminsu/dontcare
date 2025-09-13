import { PasswordResetForm } from '@/auth/components/reset_password/PasswordResetForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export const PasswordResetPage = () => {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="relative isolate min-h-screen">
        <AuthBackground />
        <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
          <PasswordResetForm />
        </div>
      </div>
    </main>
  );
};
