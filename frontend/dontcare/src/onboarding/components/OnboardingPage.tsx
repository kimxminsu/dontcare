import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

function OnboardingPage() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/home');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">환영합니다!</CardTitle>
          <CardDescription>새로운 경험을 시작할 준비가 되셨나요?</CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={handleGetStarted}>
            시작하기
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export { OnboardingPage };
