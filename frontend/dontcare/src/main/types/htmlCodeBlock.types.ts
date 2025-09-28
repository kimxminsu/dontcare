// HTMLCodeBlock 관련 타입 정의

// 뷰 모드 타입
export type ViewMode = 'code' | 'preview';

// 메인 HTMLCodeBlock 컴포넌트 Props
export interface HTMLCodeBlockProps {
  children: string;                    // HTML 코드 내용
  className?: string | undefined;      // 'language-html' 등
  node?: unknown;                     // react-markdown 노드 정보
}

// HTML 미리보기 컴포넌트 Props
export interface HTMLPreviewProps {
  content: string;                    // 정리된 HTML 내용
  className?: string;                 // 추가 CSS 클래스
}

// 코드 뷰 컴포넌트 Props
export interface CodeViewProps {
  content: string;                    // 원본 HTML 코드
  className?: string;                 // 추가 CSS 클래스
}

// 헤더 컴포넌트 Props
export interface HTMLCodeBlockHeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onExportPDF: () => Promise<void>;
  isExporting: boolean;
  hasError: boolean;
}

// PDF 내보내기 옵션
export interface PDFExportOptions {
  filename?: string;                  // 파일명 (기본값: auto-generated)
  quality?: number;                   // 이미지 품질 (1-3)
  width?: number;                     // 렌더링 너비 (기본값: 800px)
  scale?: number;                     // 스케일 팩터 (기본값: 2)
}

// PDF 내보내기 결과
export interface PDFExportResult {
  success: boolean;
  filename?: string;
  error?: string;
}

// HTML 정리 옵션
export interface HTMLSanitizerOptions {
  allowedTags?: string[];
  allowedAttributes?: string[];
  forbiddenTags?: string[];
  forbiddenAttributes?: string[];
}

// 에러 타입
export interface HTMLCodeBlockError {
  type: 'sanitization' | 'pdf_export' | 'iframe_render';
  message: string;
  originalError?: Error;
}