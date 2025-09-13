import { LoginForm } from '@/auth/components/login/LoginForm';
import { AuthBackground } from '@/shared/components/AuthBackground';

export function LoginPage() {
  return (
    <main className="relative h-[200vh] overflow-hidden bg-black text-white">
      <div className="relative isolate h-full">
        <AuthBackground />
        <div className="relative z-10 flex h-screen items-center justify-center p-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
