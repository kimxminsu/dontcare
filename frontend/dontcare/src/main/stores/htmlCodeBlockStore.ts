import { create } from 'zustand';
import type { ViewMode } from '@/main/types/htmlCodeBlock.types';

interface HTMLPreviewState {
  isLoading: boolean;
  hasError: boolean;
  lastContent: string;
}

interface HTMLCodeBlockState {
  // 각 HTML 코드 블록의 viewMode를 저장 (messageId를 key로 사용)
  viewModes: Record<string, ViewMode>;

  // 각 HTML 미리보기의 상태를 저장
  previewStates: Record<string, HTMLPreviewState>;

  // viewMode 설정
  setViewMode: (messageId: string, viewMode: ViewMode) => void;

  // viewMode 조회
  getViewMode: (messageId: string) => ViewMode;

  // 미리보기 로딩 상태 설정
  setPreviewLoading: (messageId: string, isLoading: boolean) => void;

  // 미리보기 에러 상태 설정
  setPreviewError: (messageId: string, hasError: boolean) => void;

  // 미리보기 컨텐츠 설정 (성공적으로 로드됐을 때)
  setPreviewContent: (messageId: string, content: string) => void;

  // 미리보기 상태 조회
  getPreviewState: (messageId: string) => HTMLPreviewState;

  // 컨텐츠가 변경되었는지 확인해서 리로드가 필요한지 판단
  shouldReloadPreview: (messageId: string, newContent: string) => boolean;

  // 특정 메시지의 상태 삭제 (메모리 정리용)
  removeViewMode: (messageId: string) => void;
}

/**
 * HTML 코드 블록의 viewMode와 미리보기 상태를 전역으로 관리하는 스토어
 * 컴포넌트 리렌더링과 무관하게 상태를 유지합니다.
 */
export const useHTMLCodeBlockStore = create<HTMLCodeBlockState>((set, get) => ({
  viewModes: {},
  previewStates: {},

  setViewMode: (messageId: string, viewMode: ViewMode) => {
    set((state) => ({
      viewModes: {
        ...state.viewModes,
        [messageId]: viewMode,
      },
    }));
  },

  getViewMode: (messageId: string) => {
    const state = get();
    return state.viewModes[messageId] || 'code'; // 기본값은 'code'
  },

  setPreviewLoading: (messageId: string, isLoading: boolean) => {
    set((state) => {
      const currentState = state.previewStates[messageId] || {
        isLoading: false,
        hasError: false,
        lastContent: '',
      };

      return {
        previewStates: {
          ...state.previewStates,
          [messageId]: {
            ...currentState,
            isLoading,
          },
        },
      };
    });
  },

  setPreviewError: (messageId: string, hasError: boolean) => {
    set((state) => {
      const currentState = state.previewStates[messageId] || {
        isLoading: false,
        hasError: false,
        lastContent: '',
      };

      return {
        previewStates: {
          ...state.previewStates,
          [messageId]: {
            ...currentState,
            hasError,
          },
        },
      };
    });
  },

  setPreviewContent: (messageId: string, content: string) => {
    set((state) => ({
      previewStates: {
        ...state.previewStates,
        [messageId]: {
          isLoading: false,
          hasError: false,
          lastContent: content,
        },
      },
    }));
  },

  getPreviewState: (messageId: string) => {
    const state = get();
    return (
      state.previewStates[messageId] || {
        isLoading: false,
        hasError: false,
        lastContent: '',
      }
    );
  },

  shouldReloadPreview: (messageId: string, newContent: string) => {
    const state = get();
    const previewState = state.previewStates[messageId];

    // 상태가 없거나 컨텐츠가 다르면 리로드 필요
    return !previewState || previewState.lastContent !== newContent;
  },

  removeViewMode: (messageId: string) => {
    set((state) => {
      const newViewModes = { ...state.viewModes };
      const newPreviewStates = { ...state.previewStates };
      delete newViewModes[messageId];
      delete newPreviewStates[messageId];
      return {
        viewModes: newViewModes,
        previewStates: newPreviewStates,
      };
    });
  },
}));
