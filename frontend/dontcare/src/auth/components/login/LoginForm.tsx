import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { loginSchema, type LoginFormValues } from '@/auth/schemas/auth.schemas';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { EmailInput } from '@/auth/components/shared/EmailInput';
import { PasswordInput } from '@/auth/components/shared/PasswordInput';
import { AUTH_UI_TEXTS } from '@/auth/constants/auth.messages';

export function LoginForm() {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  const onSubmit = () => {
    // 자격 증명을 로그에 기록하지 마세요. 여기에 인증 플로우를 통합하세요.
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{AUTH_UI_TEXTS.LOGIN_TITLE}</CardTitle>
        <CardDescription>{AUTH_UI_TEXTS.LOGIN_DESCRIPTION}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* 입력 필드 섹션 */}
          <div className="space-y-1">
            <Controller
              name="email"
              control={control}
              render={({ field }) => <EmailInput {...field} error={errors.email} />}
            />
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <PasswordInput {...field} error={errors.password} showRequirements={false} />
              )}
            />
          </div>

          {/* 버튼 섹션 */}
          <div className="mt-4">
            <Button type="submit" className="w-full">
              {AUTH_UI_TEXTS.LOGIN_BUTTON}
            </Button>
          </div>
        </form>
        <div className="mt-6 space-y-2 text-center">
          <p className="text-sm text-muted-foreground">
            {AUTH_UI_TEXTS.NO_ACCOUNT_TEXT}{' '}
            <Link
              to="/signup"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              {AUTH_UI_TEXTS.SIGNUP_LINK}
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            {AUTH_UI_TEXTS.FORGOT_PASSWORD_TEXT}{' '}
            <Link
              to="/password-reset"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              {AUTH_UI_TEXTS.PASSWORD_RESET_LINK}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
