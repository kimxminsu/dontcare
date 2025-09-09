import { SignupForm } from './SignupForm';
import type { SignupFormValues } from '@/auth/schemas/auth.schemas';

export const SignupPage = () => {
  const handleSignup = async (data: SignupFormValues) => {
    try {
      // TODO: API 호출로 회원가입 처리
      console.log('회원가입 데이터:', data);

      // 임시로 성공 처리
      alert('회원가입이 완료되었습니다!');
    } catch (error) {
      console.error('회원가입 오류:', error);
      alert('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <SignupForm onSubmit={handleSignup} />
    </div>
  );
};
