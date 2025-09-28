import type { HTMLPreviewProps } from '@/main/types/htmlCodeBlock.types';
import { createFullHTMLDocument } from '@/main/utils/htmlUtils';
import { useHTMLCodeBlockStore } from '@/main/stores/htmlCodeBlockStore';

/**
 * HTML 미리보기 컴포넌트
 * 전역 상태 관리를 활용하여 스크롤 시 리렌더링을 방지합니다.
 */
export function HTMLPreview({ content, className = '', messageId = 'default' }: HTMLPreviewProps) {
  // 전역 상태 사용 - React hooks 없이
  const {
    getPreviewState,
    setPreviewLoading,
    setPreviewError,
    setPreviewContent,
    shouldReloadPreview,
  } = useHTMLCodeBlockStore();

  const previewState = getPreviewState(messageId);
  const { isLoading, hasError } = previewState;

  // 순수 DOM 조작 함수 - React hooks 없이
  const loadIframeContent = (iframe: HTMLIFrameElement) => {
    if (!iframe || !content) return;

    // 컨텐츠가 변경되지 않았다면 리로드하지 않음
    if (!shouldReloadPreview(messageId, content)) {
      return;
    }

    try {
      setPreviewLoading(messageId, true);
      setPreviewError(messageId, false);

      const fullHTMLDocument = createFullHTMLDocument(content);

      // iframe onload 이벤트 리스너 추가
      const handleLoad = () => {
        setPreviewContent(messageId, content);
        iframe.removeEventListener('load', handleLoad);
      };

      const handleError = () => {
        console.warn('HTMLPreview iframe loading failed');
        setPreviewLoading(messageId, false);
        setPreviewError(messageId, true);
        iframe.removeEventListener('error', handleError);
        iframe.removeEventListener('load', handleLoad);
      };

      iframe.addEventListener('load', handleLoad);
      iframe.addEventListener('error', handleError);

      // MDN 권장: srcdoc 속성 사용 (data URL보다 더 안정적)
      iframe.srcdoc = fullHTMLDocument;
    } catch (error) {
      console.warn('HTMLPreview iframe loading failed:', error);
      setPreviewLoading(messageId, false);
      setPreviewError(messageId, true);
    }
  };

  // iframe ref 콜백 - React hooks 대신 순수 DOM 조작
  const handleIframeRef = (iframe: HTMLIFrameElement | null) => {
    if (iframe && content) {
      // 즉시 로드 시도
      loadIframeContent(iframe);
    }
  };

  // 새로고침 핸들러
  const handleRefresh = () => {
    const iframe = document.querySelector(
      `[data-message-id="${messageId}"] iframe`,
    ) as HTMLIFrameElement;
    if (iframe && content) {
      // 강제 리로드를 위해 전역 상태 초기화
      setPreviewContent(messageId, '');
      loadIframeContent(iframe);
    }
  };

  return (
    <div
      className={`html-preview relative flex h-full min-w-0 max-w-full flex-col ${className}`}
      data-message-id={messageId}
    >
      {/* 로딩 상태 */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
            <p className="text-sm text-gray-600 dark:text-gray-300">미리보기 로딩 중...</p>
          </div>
        </div>
      )}

      {/* 에러 상태 */}
      {hasError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
          <div className="p-6 text-center">
            <svg
              className="mx-auto mb-4 h-12 w-12 text-red-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <h3 className="mb-2 text-lg font-medium text-gray-900 dark:text-gray-100">
              미리보기 로드 실패
            </h3>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              HTML 콘텐츠를 렌더링하는 중 오류가 발생했습니다.
            </p>
            <button
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                  clipRule="evenodd"
                />
              </svg>
              다시 시도
            </button>
          </div>
        </div>
      )}

      {/* 미리보기 헤더 */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-2">
          <svg
            className="h-4 w-4 text-gray-500 dark:text-gray-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            HTML 미리보기
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleRefresh}
            className="rounded p-1.5 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            title="새로고침"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* iframe 콘텐츠 영역 */}
      <div className="flex-1 bg-white">
        <iframe
          ref={handleIframeRef}
          className="h-full w-full border-0"
          src="about:blank"
          title="HTML Preview"
          style={{ minHeight: '400px' }}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads allow-top-navigation-by-user-activation allow-pointer-lock allow-presentation"
        />
      </div>

      {/* 콘텐츠 정보 */}
      {!isLoading && !hasError && content && (
        <div className="border-t border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>콘텐츠 크기: {(content.length / 1024).toFixed(1)}KB</span>
            <span>스타일링 지원 ✓</span>
          </div>
        </div>
      )}
    </div>
  );
}
