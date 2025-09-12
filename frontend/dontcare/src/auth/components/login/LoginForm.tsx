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
import { EmailInput } from '@/auth/components/inputs/EmailInput';
import { PasswordInput } from '@/auth/components/inputs/PasswordInput';

const UI_TEXTS = {
  TITLE: '로그인',
  DESCRIPTION: '계속하려면 로그인하세요.',
  BUTTON: '로그인',
  NO_ACCOUNT_TEXT: '계정이 없으신가요?',
  SIGNUP_LINK: '회원가입',
  FORGOT_PASSWORD_TEXT: '비밀번호를 잊으셨나요?',
  PASSWORD_RESET_LINK: '비밀번호 초기화',
} as const;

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
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-center text-2xl">{UI_TEXTS.TITLE}</CardTitle>
        <CardDescription className="text-center">{UI_TEXTS.DESCRIPTION}</CardDescription>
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
              {UI_TEXTS.BUTTON}
            </Button>
          </div>
        </form>
        <div className="mt-6 space-y-2 text-center">
          <p className="text-sm text-muted-foreground">
            {UI_TEXTS.NO_ACCOUNT_TEXT}{' '}
            <Link
              to="/signup"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              {UI_TEXTS.SIGNUP_LINK}
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            {UI_TEXTS.FORGOT_PASSWORD_TEXT}{' '}
            <Link
              to="/password-reset"
              className="font-medium text-primary transition-colors hover:text-primary/80"
            >
              {UI_TEXTS.PASSWORD_RESET_LINK}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
