import { Navigation } from './Navigation';
import { MainContent } from './MainContent';
import { Sidebar } from './Sidebar';

function HomePage() {
  return (
    <div className="grid min-h-screen grid-cols-10 gap-0">
      {/* 왼쪽 네비게이션 - 2/10 (20%) */}
      <div className="col-span-2 border-r bg-gray-50">
        <Navigation />
      </div>

      {/* 중앙 메인 콘텐츠 - 5/10 (50%) */}
      <div className="col-span-5 border-r bg-white">
        <MainContent />
      </div>

      {/* 오른쪽 사이드바 - 3/10 (30%) */}
      <div className="col-span-3 bg-gray-50">
        <Sidebar />
      </div>
    </div>
  );
}

export { HomePage };
