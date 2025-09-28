import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import type { PDFExportOptions, PDFExportResult } from '@/main/types/htmlCodeBlock.types';
import { createFullHTMLDocument, estimateHTMLDimensions } from '@/main/utils/htmlUtils';

/**
 * HTML 콘텐츠를 PDF로 내보내는 메인 함수
 * Tailwind 인라인 스타일이 포함된 HTML을 지원합니다.
 */
export async function exportToPDF(
  htmlContent: string,
  options: PDFExportOptions = {},
): Promise<PDFExportResult> {
  try {
    // 기본 옵션 설정
    const {
      filename = `ai-report-${Date.now()}.pdf`,
      quality = 2,
      width = 800,
      scale = 2,
    } = options;

    // PDF 생성을 위한 임시 컨테이너 생성
    const container = await createTemporaryContainer(htmlContent, width);

    try {
      // HTML을 Canvas로 변환
      const canvas = await html2canvas(container, {
        width: width,
        windowWidth: width,
        scale: scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        removeContainer: false,
        imageTimeout: 10000,
        // Tailwind CSS 로딩을 위한 지연
        onclone: () => {
          return new Promise<void>((resolve) => {
            // Tailwind CSS 로딩 대기
            setTimeout(() => {
              resolve();
            }, 1000);
          });
        },
      });

      // PDF 생성
      const pdf = await createPDFFromCanvas(canvas, quality);

      // PDF 다운로드
      pdf.save(filename);

      return {
        success: true,
        filename: filename,
      };
    } finally {
      // 임시 컨테이너 정리
      cleanupTemporaryContainer(container);
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'PDF 생성에 실패했습니다.',
    };
  }
}

/**
 * PDF 생성을 위한 임시 DOM 컨테이너를 생성합니다.
 */
async function createTemporaryContainer(htmlContent: string, width: number): Promise<HTMLElement> {
  // 완전한 HTML 문서 생성
  const fullHTMLDocument = createFullHTMLDocument(htmlContent);

  // 임시 iframe 생성
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.left = '-9999px';
  iframe.style.top = '-9999px';
  iframe.style.width = `${width}px`;
  iframe.style.height = '2000px'; // 충분한 높이
  iframe.style.border = 'none';
  // 스크립트 실행 및 기능을 위한 sandbox 권한 추가
  iframe.setAttribute(
    'sandbox',
    'allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads allow-top-navigation-by-user-activation allow-pointer-lock allow-presentation',
  );

  document.body.appendChild(iframe);

  // iframe에 HTML 콘텐츠 로드
  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc) {
    throw new Error('iframe 문서에 접근할 수 없습니다.');
  }

  iframeDoc.open();
  iframeDoc.write(fullHTMLDocument);
  iframeDoc.close();

  // Tailwind CSS 로딩 대기
  await waitForStylesLoaded(iframeDoc);

  // iframe의 body 반환
  const body = iframeDoc.body;
  if (!body) {
    throw new Error('iframe 본문을 찾을 수 없습니다.');
  }

  // 컨테이너에 iframe 참조 저장 (정리용)
  (body as HTMLElement & { __cleanup_iframe?: HTMLIFrameElement }).__cleanup_iframe = iframe;

  return body;
}

/**
 * Tailwind CSS 및 기타 스타일이 로드될 때까지 대기합니다.
 */
async function waitForStylesLoaded(doc: Document): Promise<void> {
  return new Promise((resolve) => {
    // 이미지 로딩 완료 대기
    const images = doc.getElementsByTagName('img');
    let loadedImages = 0;
    const totalImages = images.length;

    if (totalImages === 0) {
      // 이미지가 없으면 스타일 로딩만 대기
      setTimeout(resolve, 1500); // Tailwind CDN 로딩 시간
      return;
    }

    const checkComplete = () => {
      loadedImages++;
      if (loadedImages >= totalImages) {
        // 모든 이미지 로딩 완료 후 추가 대기
        setTimeout(resolve, 500);
      }
    };

    // 각 이미지에 로딩 이벤트 리스너 추가
    Array.from(images).forEach((img) => {
      if (img.complete) {
        checkComplete();
      } else {
        img.onload = checkComplete;
        img.onerror = checkComplete; // 에러도 완료로 처리
      }
    });

    // 타임아웃 설정 (최대 5초 대기)
    setTimeout(() => {
      resolve();
    }, 5000);
  });
}

/**
 * Canvas를 PDF로 변환합니다.
 */
async function createPDFFromCanvas(canvas: HTMLCanvasElement, quality: number): Promise<jsPDF> {
  // 이미지 데이터 생성
  const imgData = canvas.toDataURL('image/png', quality / 3);

  // PDF 설정
  const imgWidth = 210; // A4 너비 (mm)
  const pageHeight = 295; // A4 높이 (mm)
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  // PDF 생성
  const pdf = new jsPDF('p', 'mm', 'a4');

  let heightLeft = imgHeight;
  let pageCount = 0;

  // 첫 페이지 추가
  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  heightLeft -= pageHeight;
  pageCount++;

  // 여러 페이지가 필요한 경우 추가 페이지 생성
  while (heightLeft > 0) {
    const position = -(pageCount * pageHeight); // 올바른 오프셋 계산
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    pageCount++;
  }

  return pdf;
}

/**
 * 임시 컨테이너를 정리합니다.
 */
function cleanupTemporaryContainer(container: HTMLElement): void {
  try {
    const iframe = (container as HTMLElement & { __cleanup_iframe?: HTMLIFrameElement })
      .__cleanup_iframe;
    if (iframe && iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  } catch {
    // 정리 실패 시 무시
  }
}

/**
 * PDF 내보내기가 지원되는 환경인지 확인합니다.
 */
export function isPDFExportSupported(): boolean {
  try {
    // Canvas 지원 확인
    const canvas = document.createElement('canvas');
    const canvasSupported = !!(canvas.getContext && canvas.getContext('2d'));

    // Blob 지원 확인
    const blobSupported = typeof Blob !== 'undefined';

    // 파일 다운로드 지원 확인
    const downloadSupported = 'download' in document.createElement('a');

    return canvasSupported && blobSupported && downloadSupported;
  } catch {
    return false;
  }
}

/**
 * PDF 내보내기 진행 상황을 추적하는 훅용 유틸리티
 */
export class PDFExportTracker {
  private listeners: Set<(progress: number, stage: string) => void> = new Set();

  addListener(callback: (progress: number, stage: string) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  updateProgress(progress: number, stage: string): void {
    this.listeners.forEach((callback) => {
      try {
        callback(progress, stage);
      } catch {
        // 콜백 에러 시 무시
      }
    });
  }
}

/**
 * 고급 PDF 내보내기 옵션을 제공하는 함수
 * 진행 상황 추적 및 커스텀 스타일링 지원
 */
export async function exportToPDFAdvanced(
  htmlContent: string,
  options: PDFExportOptions = {},
  tracker?: PDFExportTracker,
): Promise<PDFExportResult> {
  const updateProgress = (progress: number, stage: string) => {
    tracker?.updateProgress(progress, stage);
  };

  try {
    updateProgress(10, '콘텐츠 준비 중...');

    // HTML 콘텐츠 크기 추정
    const dimensions = estimateHTMLDimensions(htmlContent);
    const finalOptions = {
      width: dimensions.width,
      ...options,
    };

    updateProgress(25, '렌더링 준비 중...');

    const result = await exportToPDF(htmlContent, finalOptions);

    if (result.success) {
      updateProgress(100, '완료!');
    } else {
      updateProgress(0, '실패');
    }

    return result;
  } catch (error) {
    updateProgress(0, '오류 발생');
    throw error;
  }
}
