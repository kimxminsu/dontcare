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
import { loginSchema, type LoginFormData } from '@/auth/types/auth.types';
import { useAuth } from '@/auth/hooks/useAuth';

interface LoginFormProps {
  onSuccess?: () => void;
  onSignupClick?: () => void;
  onResetClick?: () => void;
}

function LoginForm({ onSuccess, onSignupClick, onResetClick }: LoginFormProps) {
  const { login, isLoading } = useAuth();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data);

      // 성공 시 콜백 호출
      onSuccess?.();
    } catch (error) {
      // TODO: 에러 토스트 또는 폼 에러 표시
      console.error('로그인 실패:', error);
    }
  };

  return (
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>이메일</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="이메일을 입력하세요" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>비밀번호</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="비밀번호를 입력하세요" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex flex-col gap-2">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? '로그인 중...' : '로그인'}
            </Button>

            <div className="flex justify-between text-sm text-gray-600">
              <button type="button" className="hover:underline" onClick={onSignupClick}>
                회원가입
              </button>
              <button type="button" className="hover:underline" onClick={onResetClick}>
                비밀번호 찾기
              </button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}

export { LoginForm };
