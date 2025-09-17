import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/auth/stores/authStore';
import { Background } from '@/onboarding/components/Background';
import { Hero } from '@/onboarding/components/Hero';
import { ServiceIntro } from '@/onboarding/components/ServiceIntro';
import { UsageGuide } from '@/onboarding/components/UsageGuide';
import { Legal } from '@/onboarding/components/Legal';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  // 인증된 사용자는 홈페이지로 리다이렉트
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('🎯 [ONBOARDING] 인증된 사용자 감지, 홈으로 리다이렉트:', {
        isAuthenticated,
        hasUser: !!user,
        userEmail: user?.email,
      });
      navigate('/home', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);
  return (
    <main className="relative min-h-screen bg-black text-white">
      <div className="relative isolate">
        <Background />
        <Hero />
        <ServiceIntro />
        <UsageGuide />
        <Legal />
      </div>
    </main>
  );
}
