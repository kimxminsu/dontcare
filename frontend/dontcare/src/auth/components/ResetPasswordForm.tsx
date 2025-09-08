import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { resetPasswordSchema, type ResetPasswordFormData } from '@/auth/types/auth.types';
import { useAuth } from '@/auth/hooks/useAuth';

interface ResetPasswordFormProps {
  onSuccess?: () => void;
  onBackClick?: () => void;
}

function ResetPasswordForm({ onSuccess, onBackClick }: ResetPasswordFormProps) {
  const { resetPassword, isLoading } = useAuth();

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      await resetPassword(data.email);

      // 성공 시 콜백 호출
      onSuccess?.();
    } catch (error) {
      // TODO: 에러 토스트 또는 폼 에러 표시
      console.error('비밀번호 재설정 요청 실패:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 space-y-2 text-center">
        <h3 className="text-lg font-medium">비밀번호 재설정</h3>
        <p className="text-sm text-gray-600">
          가입하신 이메일 주소를 입력하시면 비밀번호 재설정 링크를 보내드립니다.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>이메일</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="가입하신 이메일을 입력하세요" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? '전송 중...' : '재설정 링크 전송'}
          </Button>

          <div className="text-center text-sm text-gray-600">
            <button type="button" className="text-primary hover:underline" onClick={onBackClick}>
              ← 로그인으로 돌아가기
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export { ResetPasswordForm };
