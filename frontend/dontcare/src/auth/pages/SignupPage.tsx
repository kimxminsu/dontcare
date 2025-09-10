import { SignupForm } from '@/auth/components/forms/SignupForm';
import type { SignupFormValues } from '@/auth/schemas/auth.schemas';
import { AUTH_API_MESSAGES } from '@/auth/constants/auth.apiMessages';

export const SignupPage = () => {
  const handleSignup = async (data: SignupFormValues) => {
    // TODO: data를 사용하여 API 호출 구현
    void data;
    try {
      // TODO: API 호출로 회원가입 처리 (개인정보 로그 금지)
      if (process.env.NODE_ENV !== 'production') {
        console.debug(AUTH_API_MESSAGES.SIGNUP_DEBUG); // 원시 페이로드 미노출
      }

      // 임시로 성공 처리 (개발 환경에서만 알림)
      if (process.env.NODE_ENV !== 'production') {
        alert(AUTH_API_MESSAGES.SIGNUP_SUCCESS); // TODO: 토스트/인라인 메시지로 교체
      }
    } catch (error) {
      console.error(AUTH_API_MESSAGES.SIGNUP_ERROR_DEBUG, error);
      if (process.env.NODE_ENV !== 'production') {
        alert(AUTH_API_MESSAGES.SIGNUP_ERROR);
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignupForm onSubmit={handleSignup} />
    </div>
  );
};
