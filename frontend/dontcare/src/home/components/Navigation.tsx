import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { LoginForm } from '@/auth/components/LoginForm';
import { SignupForm } from '@/auth/components/SignupForm';
import { ResetPasswordForm } from '@/auth/components/ResetPasswordForm';
import { useAuth } from '@/auth/hooks/useAuth';

type AuthDialogType = 'login' | 'signup' | 'reset' | null;

function Navigation() {
  const { isAuthenticated, user, logout } = useAuth();
  const [authDialog, setAuthDialog] = useState<AuthDialogType>(null);

  const navigationItems = [
    { label: '홈', path: '/home' },
    { label: '채팅', path: '/chat' },
    { label: '설정', path: '/settings' },
  ];

  const closeAuthDialog = () => setAuthDialog(null);

  const getDialogTitle = () => {
    switch (authDialog) {
      case 'login':
        return '로그인';
      case 'signup':
        return '회원가입';
      case 'reset':
        return '비밀번호 재설정';
      default:
        return '';
    }
  };

  const renderAuthForm = () => {
    switch (authDialog) {
      case 'login':
        return (
          <LoginForm
            onSuccess={closeAuthDialog}
            onSignupClick={() => setAuthDialog('signup')}
            onResetClick={() => setAuthDialog('reset')}
          />
        );
      case 'signup':
        return (
          <SignupForm onSuccess={closeAuthDialog} onLoginClick={() => setAuthDialog('login')} />
        );
      case 'reset':
        return (
          <ResetPasswordForm
            onSuccess={closeAuthDialog}
            onBackClick={() => setAuthDialog('login')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <nav className="flex h-full flex-col justify-between p-4">
      {/* 상단 네비게이션 메뉴 */}
      <div className="space-y-2">
        <h2 className="mb-4 text-lg font-semibold">메뉴</h2>
        {navigationItems.map((item) => (
          <Button
            key={item.path}
            variant="ghost"
            className="w-full justify-start text-left"
            onClick={() => {
              // 추후 라우팅 구현
              console.log(`Navigate to ${item.path}`);
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {/* 하단 인증/사용자 정보 영역 */}
      <div className="space-y-2">
        {isAuthenticated && user ? (
          // 로그인된 상태
          <div className="space-y-3">
            <div className="rounded-lg bg-white p-3 shadow-sm">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <Button variant="outline" className="w-full" onClick={logout}>
              로그아웃
            </Button>
          </div>
        ) : (
          // 로그인되지 않은 상태
          <>
            <Dialog open={authDialog !== null} onOpenChange={(open) => !open && closeAuthDialog()}>
              <DialogTrigger asChild>
                <Button className="w-full" onClick={() => setAuthDialog('login')}>
                  로그인
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{getDialogTitle()}</DialogTitle>
                </DialogHeader>
                {renderAuthForm()}
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="w-full" onClick={() => setAuthDialog('signup')}>
              회원가입
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}

export { Navigation };
