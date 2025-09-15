import { LoginForm } from '@/auth/components/login/LoginForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export function LoginPage() {
  return (
    <main className="relative h-screen overflow-y-auto bg-black text-white">
      <AuthBackground />
      <div className="relative isolate min-h-screen">
        <div className="relative z-10 flex min-h-screen items-start justify-center p-6 pb-6 pt-12 md:pt-16">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
