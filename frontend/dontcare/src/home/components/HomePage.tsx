import { Link } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';

export function HomePage() {
  return (
    <div className="min-h-dvh bg-background">
      <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center sm:min-h-[calc(100dvh-6rem)] lg:min-h-[calc(100dvh-8rem)]">
          <div className="w-full max-w-2xl text-center">
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">홈페이지</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              온보딩을 완료하고 홈페이지에 도착했습니다!
            </p>
            <div className="mt-8">
              <Button asChild size="lg" className="px-8 py-3 text-lg">
                <Link to="/login">로그인하러 가기</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
