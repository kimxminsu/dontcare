import { LoginForm } from '@/auth/components/login/LoginForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export function LoginPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="relative isolate min-h-screen">
        <AuthBackground />
        <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
