import { SignupForm } from '@/auth/components/SignupForm';
import type { SignupFormValues } from '@/auth/schemas/auth.schemas';

export const SignupPage = () => {
  const handleSignup = async (data: SignupFormValues) => {
    // TODO: data를 사용하여 API 호출 구현
    void data;
    try {
      // TODO: API 호출로 회원가입 처리 (개인정보 로그 금지)
      if (process.env.NODE_ENV !== 'production') {
        console.debug('회원가입 제출됨'); // 원시 페이로드 미노출
      }

      // 임시로 성공 처리 (개발 환경에서만 알림)
      if (process.env.NODE_ENV !== 'production') {
        alert('회원가입이 완료되었습니다!'); // TODO: 토스트/인라인 메시지로 교체
      }
    } catch (error) {
      console.error('회원가입 오류:', error);
      if (process.env.NODE_ENV !== 'production') {
        alert('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.');
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignupForm onSubmit={handleSignup} />
    </div>
  );
};
