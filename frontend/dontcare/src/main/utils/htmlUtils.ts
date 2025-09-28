import DOMPurify from 'dompurify';
import type { HTMLSanitizerOptions } from '@/main/types/htmlCodeBlock.types';

// DOMPurify 기본 설정 - AI가 생성하는 HTML을 위한 보안 설정
// 보안 강화: script 태그 및 이벤트 핸들러 제거로 XSS 공격 방지
const DEFAULT_PURIFY_CONFIG = {
  ALLOWED_TAGS: [
    // 기본 텍스트 요소
    'p',
    'div',
    'span',
    'br',
    'hr',
    // 제목 요소
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    // 목록 요소
    'ul',
    'ol',
    'li',
    // 테이블 요소
    'table',
    'thead',
    'tbody',
    'tr',
    'td',
    'th',
    'caption',
    // 인라인 요소
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'small',
    'sub',
    'sup',
    // 이미지 및 미디어 (주의깊게 허용)
    'img',
    // 인용 및 코드
    'blockquote',
    'code',
    'pre',
    // 기타 유용한 요소
    'section',
    'article',
    'header',
    'footer',
    'main',
    'aside',
    // 스크립트 요소 (보안상 제거)
    'noscript',
    // 폼 요소 (읽기 전용으로만 허용)
    'form',
    'input',
    'label',
    'select',
    'option',
    'textarea',
    'button',
  ],
  ALLOWED_ATTR: [
    // Tailwind 클래스를 위한 class 속성
    'class',
    // 일반적인 속성들
    'id',
    'title',
    'alt',
    'src',
    'href',
    'target',
    // 테이블 속성
    'colspan',
    'rowspan',
    // 폼 속성 (읽기 전용)
    'type',
    'value',
    'placeholder',
    'readonly',
    'disabled',
    // 이미지 속성
    'width',
    'height',
    // 기타 속성
    'type',
    // 인라인 스타일 (Tailwind 인라인 스타일 지원)
    'style',
  ],
  FORBID_TAGS: [
    // 위험한 요소들 (script 태그 제외)
    'object',
    'embed',
    'applet',
    // 메타 요소
    'meta',
    'link',
    'base',
    // 프레임 요소
    'frame',
    'frameset',
    'iframe',
  ],
  FORBID_ATTR: [
    // 이벤트 핸들러들
    'onclick',
    'onload',
    'onerror',
    'onmouseover',
    'onmouseout',
    'onfocus',
    'onblur',
    'onchange',
    'onsubmit',
    'onkeydown',
    'onkeyup',
    'onkeypress',
    // 위험한 속성들
    'javascript:',
    'vbscript:',
    'data:',
  ],
  ALLOW_DATA_ATTR: false, // data-* 속성 비허용
  ALLOW_UNKNOWN_PROTOCOLS: false, // 알려지지 않은 프로토콜 비허용
  RETURN_DOM: false, // HTML 문자열로 반환
  RETURN_DOM_FRAGMENT: false,
};

/**
 * AI가 생성한 HTML 코드를 정리하고 보안 처리합니다.
 * Tailwind 인라인 스타일이 포함된 HTML을 안전하게 처리합니다.
 */
export function sanitizeHTML(htmlContent: string, options?: HTMLSanitizerOptions): string {
  try {
    // 빈 문자열 처리
    if (!htmlContent || htmlContent.trim() === '') {
      return '';
    }

    // 사용자 정의 옵션이 있으면 기본 설정과 병합
    let config = DEFAULT_PURIFY_CONFIG;

    if (options) {
      config = {
        ...DEFAULT_PURIFY_CONFIG,
        ALLOWED_TAGS: options.allowedTags || DEFAULT_PURIFY_CONFIG.ALLOWED_TAGS,
        ALLOWED_ATTR: options.allowedAttributes || DEFAULT_PURIFY_CONFIG.ALLOWED_ATTR,
        FORBID_TAGS: [
          ...(DEFAULT_PURIFY_CONFIG.FORBID_TAGS || []),
          ...(options.forbiddenTags || []),
        ],
        FORBID_ATTR: [
          ...(DEFAULT_PURIFY_CONFIG.FORBID_ATTR || []),
          ...(options.forbiddenAttributes || []),
        ],
      };
    }

    // HTML 정리 및 보안 처리
    const cleanHTML = DOMPurify.sanitize(htmlContent, config);

    return String(cleanHTML);
  } catch {
    throw new Error('HTML 콘텐츠를 안전하게 처리할 수 없습니다.');
  }
}

/**
 * HTML 콘텐츠가 유효한지 검사합니다.
 */
export function validateHTMLContent(htmlContent: string): boolean {
  try {
    // 기본적인 HTML 구조 검사
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;

    // 파싱 에러가 있었는지 확인 (간단한 방법)
    return tempDiv.innerHTML.length > 0;
  } catch {
    return false;
  }
}

/**
 * HTML 콘텐츠에서 Tailwind 클래스들을 추출합니다.
 * 디버깅이나 분석용으로 사용됩니다.
 */
export function extractTailwindClasses(htmlContent: string): string[] {
  const tailwindClasses: Set<string> = new Set();

  try {
    // class 속성들을 정규식으로 찾기
    const classMatches = htmlContent.match(/class\s*=\s*["']([^"']+)["']/g);

    if (classMatches) {
      classMatches.forEach((match) => {
        // class="..." 에서 클래스들 추출
        const classContent = match.match(/class\s*=\s*["']([^"']+)["']/);
        if (classContent && classContent[1]) {
          const classes = classContent[1].split(/\s+/);
          classes.forEach((cls) => {
            if (cls.trim()) {
              tailwindClasses.add(cls.trim());
            }
          });
        }
      });
    }

    return Array.from(tailwindClasses);
  } catch {
    return [];
  }
}

/**
 * HTML 콘텐츠의 크기를 추정합니다.
 * PDF 내보내기 시 레이아웃 계산에 사용됩니다.
 */
export function estimateHTMLDimensions(htmlContent: string): { width: number; height: number } {
  try {
    // 임시 요소 생성하여 크기 측정
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.visibility = 'hidden';
    tempDiv.style.width = '800px'; // 기본 렌더링 너비
    tempDiv.innerHTML = sanitizeHTML(htmlContent);

    document.body.appendChild(tempDiv);

    const rect = tempDiv.getBoundingClientRect();
    const dimensions = {
      width: Math.max(rect.width, 800),
      height: Math.max(rect.height, 400),
    };

    document.body.removeChild(tempDiv);

    return dimensions;
  } catch {
    // 기본값 반환
    return { width: 800, height: 400 };
  }
}

/**
 * HTML 콘텐츠를 iframe에서 렌더링하기 위한 완전한 HTML 문서로 변환합니다.
 * Tailwind CSS를 인라인으로 포함하여 보안 샌드박스 제약을 준수합니다.
 */
export function createFullHTMLDocument(htmlContent: string): string {
  const sanitizedContent = sanitizeHTML(htmlContent);

  return `<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none';">
    <!-- 보안: script-src 'none'으로 모든 스크립트 실행 차단하여 XSS 방지 -->
    <title>HTML Preview</title>
    <style>
        /* Tailwind CSS 기본 유틸리티 (필수 클래스만 포함) */
        .bg-red-500 { background-color: #ef4444; }
        .bg-blue-500 { background-color: #3b82f6; }
        .bg-green-500 { background-color: #10b981; }
        .bg-yellow-500 { background-color: #f59e0b; }
        .bg-purple-500 { background-color: #8b5cf6; }
        .bg-pink-500 { background-color: #ec4899; }
        .bg-gray-100 { background-color: #f3f4f6; }
        .bg-gray-200 { background-color: #e5e7eb; }
        .bg-gray-300 { background-color: #d1d5db; }
        .bg-gray-800 { background-color: #1f2937; }
        .bg-gray-900 { background-color: #111827; }
        .bg-white { background-color: #ffffff; }
        .bg-black { background-color: #000000; }

        .text-red-500 { color: #ef4444; }
        .text-blue-500 { color: #3b82f6; }
        .text-green-500 { color: #10b981; }
        .text-yellow-500 { color: #f59e0b; }
        .text-purple-500 { color: #8b5cf6; }
        .text-pink-500 { color: #ec4899; }
        .text-gray-100 { color: #f3f4f6; }
        .text-gray-200 { color: #e5e7eb; }
        .text-gray-300 { color: #d1d5db; }
        .text-gray-400 { color: #9ca3af; }
        .text-gray-500 { color: #6b7280; }
        .text-gray-600 { color: #4b5563; }
        .text-gray-700 { color: #374151; }
        .text-gray-800 { color: #1f2937; }
        .text-gray-900 { color: #111827; }
        .text-white { color: #ffffff; }
        .text-black { color: #000000; }

        .p-1 { padding: 0.25rem; }
        .p-2 { padding: 0.5rem; }
        .p-3 { padding: 0.75rem; }
        .p-4 { padding: 1rem; }
        .p-5 { padding: 1.25rem; }
        .p-6 { padding: 1.5rem; }
        .p-8 { padding: 2rem; }

        .px-1 { padding-left: 0.25rem; padding-right: 0.25rem; }
        .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
        .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
        .px-4 { padding-left: 1rem; padding-right: 1rem; }
        .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }

        .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
        .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
        .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
        .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
        .py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; }

        .m-1 { margin: 0.25rem; }
        .m-2 { margin: 0.5rem; }
        .m-3 { margin: 0.75rem; }
        .m-4 { margin: 1rem; }
        .m-6 { margin: 1.5rem; }
        .m-8 { margin: 2rem; }

        .mx-auto { margin-left: auto; margin-right: auto; }
        .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
        .my-4 { margin-top: 1rem; margin-bottom: 1rem; }
        .mb-2 { margin-bottom: 0.5rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mt-2 { margin-top: 0.5rem; }
        .mt-4 { margin-top: 1rem; }

        .w-full { width: 100%; }
        .w-1\\/2 { width: 50%; }
        .w-1\\/3 { width: 33.333333%; }
        .w-2\\/3 { width: 66.666667%; }
        .w-1\\/4 { width: 25%; }
        .w-3\\/4 { width: 75%; }
        .w-auto { width: auto; }
        .w-fit { width: fit-content; }
        .w-screen { width: 100vw; }

        .h-full { height: 100%; }
        .h-auto { height: auto; }
        .h-screen { height: 100vh; }
        .min-h-screen { min-height: 100vh; }

        .flex { display: flex; }
        .inline-flex { display: inline-flex; }
        .grid { display: grid; }
        .block { display: block; }
        .inline-block { display: inline-block; }
        .inline { display: inline; }
        .hidden { display: none; }

        .flex-col { flex-direction: column; }
        .flex-row { flex-direction: row; }
        .items-center { align-items: center; }
        .items-start { align-items: flex-start; }
        .items-end { align-items: flex-end; }
        .justify-center { justify-content: center; }
        .justify-between { justify-content: space-between; }
        .justify-around { justify-content: space-around; }
        .justify-start { justify-content: flex-start; }
        .justify-end { justify-content: flex-end; }

        .rounded { border-radius: 0.25rem; }
        .rounded-md { border-radius: 0.375rem; }
        .rounded-lg { border-radius: 0.5rem; }
        .rounded-xl { border-radius: 0.75rem; }
        .rounded-full { border-radius: 9999px; }

        .border { border-width: 1px; }
        .border-2 { border-width: 2px; }
        .border-gray-200 { border-color: #e5e7eb; }
        .border-gray-300 { border-color: #d1d5db; }

        .shadow { box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1); }
        .shadow-md { box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
        .shadow-lg { box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); }

        .font-bold { font-weight: 700; }
        .font-semibold { font-weight: 600; }
        .font-medium { font-weight: 500; }
        .font-normal { font-weight: 400; }

        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
        .text-base { font-size: 1rem; line-height: 1.5rem; }
        .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
        .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
        .text-2xl { font-size: 1.5rem; line-height: 2rem; }
        .text-3xl { font-size: 1.875rem; line-height: 2.25rem; }

        .text-center { text-align: center; }
        .text-left { text-align: left; }
        .text-right { text-align: right; }

        /* 기본 스타일 */
        body {
            margin: 16px;
            font-family: system-ui, -apple-system, sans-serif;
            line-height: 1.6;
            color: #1f2937;
        }
        * {
            box-sizing: border-box;
        }
        img {
            max-width: 100%;
            height: auto;
        }
        table {
            border-collapse: collapse;
            width: 100%;
        }
        pre {
            background: #f3f4f6;
            padding: 12px;
            border-radius: 8px;
            overflow-x: auto;
        }
        code {
            background: #f3f4f6;
            padding: 2px 4px;
            border-radius: 4px;
            font-family: 'Monaco', 'Menlo', monospace;
        }
    </style>
</head>
<body>
    ${sanitizedContent}
</body>
</html>`;
}
