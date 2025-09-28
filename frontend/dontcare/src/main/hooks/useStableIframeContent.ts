import { useRef, useState, useEffect, useCallback } from 'react';
import { createFullHTMLDocument } from '@/main/utils/htmlUtils';

interface UseStableIframeContentOptions {
  content: string;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
}

interface UseStableIframeContentReturn {
  isLoading: boolean;
  hasError: boolean;
  loadIframeContent: () => void;
}

/**
 * iframe 콘텐츠 로딩을 최적화하는 커스텀 훅
 * 실제 content가 변경되었을 때만 iframe을 다시 로딩하여 불필요한 리렌더링을 방지합니다.
 */
export function useStableIframeContent({
  content,
  iframeRef,
}: UseStableIframeContentOptions): UseStableIframeContentReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // 이전 content를 저장하여 실제 변경 여부 확인
  const prevContentRef = useRef<string>('');
  const isLoadingRef = useRef(false);

  // 스타일 로딩 완료 대기 함수
  const waitForStylesLoad = useCallback((doc: Document): Promise<void> => {
    return new Promise((resolve) => {
      const checkStylesLoaded = () => {
        try {
          const testEl = doc.createElement('div');
          testEl.className = 'text-red-500 hidden';
          doc.body.appendChild(testEl);

          const styles = doc.defaultView?.getComputedStyle(testEl);
          const isLoaded = styles?.color === 'rgb(239, 68, 68)' && styles?.display === 'none';

          doc.body.removeChild(testEl);
          return isLoaded;
        } catch {
          return true; // 스타일 체크 실패 시 로딩 완료로 간주
        }
      };

      // 스타일이 적용되었는지 체크
      if (checkStylesLoaded()) {
        resolve();
        return;
      }

      // 최대 1초 동안 50ms마다 체크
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
  }, []);

  // iframe 콘텐츠 로딩 함수 (의존성 최소화)
  const loadIframeContent = useCallback(async () => {
    const iframe = iframeRef.current;
    if (!iframe || isLoadingRef.current) return;

    // 현재 content를 로컬 변수로 저장하여 클로저 문제 해결
    const currentContent = content;

    try {
      isLoadingRef.current = true;
      setIsLoading(true);
      setHasError(false);

      // iframe 문서 접근
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) {
        throw new Error('iframe 문서에 접근할 수 없습니다.');
      }

      // 완전한 HTML 문서 생성 및 작성
      const fullHTMLDocument = createFullHTMLDocument(currentContent);
      iframeDoc.open();
      iframeDoc.write(fullHTMLDocument);
      iframeDoc.close();

      // 스타일 로딩 완료 대기
      await waitForStylesLoad(iframeDoc);

      // 이전 content 업데이트
      prevContentRef.current = currentContent;

      // 로딩 완료
      setIsLoading(false);
      setHasError(false);
    } catch (error) {
      console.warn('HTMLPreview iframe loading failed:', error);
      setIsLoading(false);
      setHasError(true);
    } finally {
      isLoadingRef.current = false;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, waitForStylesLoad]); // iframeRef는 ref이므로 의존성에서 제외

  // content가 실제로 변경되었을 때만 iframe 로딩
  useEffect(() => {
    // content가 실제로 변경되었는지 확인
    if (content && content !== prevContentRef.current && iframeRef.current) {
      loadIframeContent();
    }
    // 컴포넌트 마운트 시 최초 로딩
    else if (content && iframeRef.current && prevContentRef.current === '') {
      loadIframeContent();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]); // loadIframeContent, iframeRef 의존성 의도적 제외 (성능 최적화)

  return {
    isLoading,
    hasError,
    loadIframeContent,
  };
}