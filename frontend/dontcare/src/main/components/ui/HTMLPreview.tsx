import { useRef, useState, useEffect, useCallback } from 'react';
import type { HTMLPreviewProps } from '@/main/types/htmlCodeBlock.types';
import { createFullHTMLDocument } from '@/main/utils/htmlUtils';

/**
 * 안전한 iframe을 사용한 HTML 미리보기 컴포넌트
 * 인라인 스타일이 포함된 HTML을 실시간으로 렌더링합니다.
 *
 * 보안 정책:
 * - iframe sandbox에서 allow-same-origin만 허용하여 DOM 접근 허용
 * - 스크립트 실행 차단으로 XSS 공격 방지
 * - 안전한 DOM 조작으로 스타일링된 HTML/CSS 미리보기 제공
 */
export function HTMLPreview({ content, className = '' }: HTMLPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // 스타일 로딩 완료 대기 함수 (인라인 CSS 사용)
  const waitForStylesLoad = (doc: Document): Promise<void> => {
    return new Promise((resolve) => {
      // 인라인 스타일이 적용되었는지 확인
      const checkStylesLoaded = () => {
        const testEl = doc.createElement('div');
        testEl.className = 'text-red-500 hidden';
        doc.body.appendChild(testEl);

        const styles = doc.defaultView?.getComputedStyle(testEl);
        const isLoaded = styles?.color === 'rgb(239, 68, 68)' && styles?.display === 'none';

        doc.body.removeChild(testEl);
        return isLoaded;
      };

      // 스타일이 적용되었는지 체크 (인라인 CSS는 즉시 적용됨)
      if (checkStylesLoaded()) {
        resolve();
        return;
      }

      // 최대 1초 동안 50ms마다 체크 (인라인 CSS이므로 빠름)
      let attempts = 0;
      const maxAttempts = 20;

      const interval = setInterval(() => {
        attempts++;

        if (checkStylesLoaded() || attempts >= maxAttempts) {
          clearInterval(interval);
          resolve();
        }
      }, 50);
    });
  };

  // iframe 콘텐츠 로딩 처리
  const loadIframeContent = useCallback(async () => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    try {
      setIsLoading(true);
      setHasError(false);

      // iframe 문서 접근
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) {
        throw new Error('iframe 문서에 접근할 수 없습니다.');
      }

      // 완전한 HTML 문서 생성 및 작성
      const fullHTMLDocument = createFullHTMLDocument(content);
      iframeDoc.open();
      iframeDoc.write(fullHTMLDocument);
      iframeDoc.close();

      // 스타일 로딩 완료 대기
      await waitForStylesLoad(iframeDoc);

      // 링크를 안전하게 처리 (target="_blank" 추가)
      const links = iframeDoc.querySelectorAll('a[href]');
      links.forEach((link) => {
        const href = link.getAttribute('href');
        if (href && (href.startsWith('http') || href.startsWith('https'))) {
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
        } else if (href && !href.startsWith('#')) {
          // 상대 링크나 기타 링크는 무효화
          link.removeAttribute('href');
          const linkElement = link as HTMLElement;
          linkElement.style.color = '#6b7280';
          linkElement.style.textDecoration = 'none';
          linkElement.style.cursor = 'default';
        }
      });

      // 폼 요소를 비활성화
      const forms = iframeDoc.querySelectorAll('form');
      forms.forEach((form) => {
        const inputs = form.querySelectorAll('input, textarea, select, button');
        inputs.forEach((input) => {
          (input as HTMLInputElement).disabled = true;
        });
      });

      // 로딩 완료
      setIsLoading(false);
      setHasError(false);
    } catch {
      setIsLoading(false);
      setHasError(true);
    }
  }, [content]);

  // 콘텐츠 변경 시 iframe 로딩
  useEffect(() => {
    if (content && iframeRef.current) {
      loadIframeContent();
    }
  }, [content, loadIframeContent]);

  // 새로고침 핸들러
  const handleRefresh = () => {
    if (iframeRef.current && content) {
      loadIframeContent();
    }
  };

  return (
    <div className={`html-preview relative flex h-full min-w-0 max-w-full flex-col ${className}`}>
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
                d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* iframe 콘텐츠 영역 */}
      <div className="flex-1 bg-white">
        <iframe
          ref={iframeRef}
          className="h-full w-full border-0"
          src="about:blank"
          sandbox="allow-same-origin"
          title="HTML Preview"
          // 보안: allow-same-origin만 허용하여 DOM 접근은 가능하되 스크립트 실행은 차단
          // 안전한 DOM 조작(스타일 체크, 링크 처리)은 가능하지만 인라인 스크립트는 실행되지 않음
          style={{ minHeight: '400px' }}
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
