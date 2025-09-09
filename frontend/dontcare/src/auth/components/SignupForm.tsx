import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { EmailInput } from '@/auth/components/EmailInput';
import { EmailVerificationInput } from '@/auth/components/EmailVerificationInput';
import { NameInput } from '@/auth/components/NameInput';
import { PasswordInput } from '@/auth/components/PasswordInput';
import { ConfirmPasswordInput } from '@/auth/components/ConfirmPasswordInput';
import { signupSchema, type SignupFormValues } from '@/auth/schemas/auth.schemas';

interface SignupFormProps {
  onSubmit: (data: SignupFormValues) => void;
  isLoading?: boolean;
}

export const SignupForm = ({ onSubmit, isLoading = false }: SignupFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onBlur',
  });

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-center text-2xl">회원가입</CardTitle>
        <CardDescription className="text-center">
          계정을 생성하여 서비스를 이용해보세요
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* 입력 필드 섹션 */}
          <div className="space-y-1">
            <EmailInput {...register('email')} error={errors.email} autoComplete="email" />

            <EmailVerificationInput
              {...register('emailVerification')}
              error={errors.emailVerification}
            />

            <NameInput {...register('name')} error={errors.name} autoComplete="name" />

            <PasswordInput
              {...register('password')}
              error={errors.password}
              autoComplete="new-password"
            />

            <ConfirmPasswordInput
              {...register('confirmPassword')}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />
          </div>

          {/* 버튼 섹션 */}
          <div className="mt-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? '가입 중...' : '회원가입'}
            </Button>
          </div>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            이미 계정이 있으신가요?{' '}
            <Link
              to="/login"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              로그인
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
