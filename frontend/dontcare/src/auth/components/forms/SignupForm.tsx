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
import { EmailInput } from '@/auth/components/inputs/EmailInput';
import { EmailVerificationInput } from '@/auth/components/inputs/EmailVerificationInput';
import { NameInput } from '@/auth/components/inputs/NameInput';
import { PasswordInput } from '@/auth/components/inputs/PasswordInput';
import { ConfirmPasswordInput } from '@/auth/components/inputs/ConfirmPasswordInput';
import { signupSchema, type SignupFormValues } from '@/auth/schemas/auth.schemas';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.uiTexts';
import type { SignupFormProps } from '@/auth/types/auth.types';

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
        <CardTitle className="text-center text-2xl">{AUTH_UI_TEXTS.SIGNUP_TITLE}</CardTitle>
        <CardDescription className="text-center">
          {AUTH_UI_TEXTS.SIGNUP_DESCRIPTION}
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
              {isLoading ? AUTH_UI_TEXTS.SIGNUP_BUTTON_LOADING : AUTH_UI_TEXTS.SIGNUP_BUTTON}
            </Button>
          </div>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {AUTH_UI_TEXTS.HAVE_ACCOUNT_TEXT}{' '}
            <Link
              to="/login"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              {AUTH_UI_TEXTS.LOGIN_LINK}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
