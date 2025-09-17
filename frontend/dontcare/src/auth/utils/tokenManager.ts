import { refreshTokenApi } from '@/auth/services/authApi';
import { useAuthStore } from '@/auth/stores/authStore';
import type { ApiError } from '@/auth/types/auth.api.types';

/**
 * 토큰 관리 유틸리티
 *
 * @description
 * - 메모리 기반 토큰 저장 및 관리
 * - 자동 토큰 갱신 및 로테이션
 * - XSS 공격으로부터 토큰 보호
 * - httpOnly 쿠키와 함께 사용하여 보안 강화
 */

interface TokenRefreshOptions {
  retryCount?: number;
  maxRetries?: number;
}

class TokenManager {
  private static instance: TokenManager;
  private refreshPromise: Promise<string> | null = null;
  private isClearing = false;

  private constructor() {}

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  /**
   * 현재 액세스 토큰 가져오기
   */
  getAccessToken(): string | null {
    return useAuthStore.getState().getAccessToken();
  }

  /**
   * 토큰이 유효한지 확인
   */
  isTokenValid(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;
    try {
      const payload = this._decodeJwtPayload(token);
      if (!payload || typeof payload.exp !== 'number') return false;
      const now = Math.floor(Date.now() / 1000);
      const leewaySec = 30;
      return payload.exp - leewaySec > now;
    } catch {
      return false;
    }
  }

  // base64url-safe JWT 페이로드 디코딩
  private _decodeJwtPayload(token: string): Record<string, unknown> | null {
    const parts = token.split('.');
    if (parts.length < 2) return null;

    const payloadPart = parts[1];
    if (!payloadPart) return null;

    let b64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4;
    if (pad) b64 += '='.repeat(4 - pad);
    const json = globalThis.atob(b64);
    return JSON.parse(json);
  }

  /**
   * 토큰 갱신 (중복 요청 방지)
   */
  async refreshAccessToken(options: TokenRefreshOptions = {}): Promise<string> {
    const { retryCount = 0, maxRetries = 3 } = options;

    console.log('🔑 [TOKEN_MANAGER] 토큰 갱신 요청:', {
      retryCount,
      maxRetries,
      hasExistingPromise: !!this.refreshPromise,
    });

    // 이미 갱신 중인 경우 동일한 Promise 반환
    if (this.refreshPromise) {
      console.log('🔑 [TOKEN_MANAGER] 이미 갱신 중, 기존 Promise 반환');
      return this.refreshPromise;
    }

    this.refreshPromise = this._performTokenRefresh(retryCount, maxRetries);

    try {
      const newToken = await this.refreshPromise;
      console.log('🔑 [TOKEN_MANAGER] 토큰 갱신 성공:', {
        tokenLength: newToken?.length || 0,
      });
      return newToken;
    } finally {
      this.refreshPromise = null;
      console.log('🔑 [TOKEN_MANAGER] 토큰 갱신 Promise 정리');
    }
  }

  /**
   * 실제 토큰 갱신 수행
   * httpOnly 쿠키의 refresh token을 사용하여 새로운 access token 발급
   */
  private async _performTokenRefresh(retryCount: number, maxRetries: number): Promise<string> {
    console.log('🔑 [TOKEN_MANAGER] 실제 토큰 갱신 수행:', {
      retryCount,
      maxRetries,
    });

    try {
      // httpOnly 쿠키의 refresh token이 자동으로 전송됨
      console.log(
        '🔑 [TOKEN_MANAGER] refreshTokenApi 호출 시작 (쿠키에서 refresh token 자동 전송)',
      );

      // API 가이드에 따르면 빈 객체 전달 (서버에서 쿠키 읽어야 함)
      const result = await refreshTokenApi({});
      console.log('🔑 [TOKEN_MANAGER] refreshTokenApi 전체 응답:', result);

      const { access } = result;
      console.log('🔑 [TOKEN_MANAGER] refreshTokenApi 응답 받음:', {
        hasAccess: !!access,
        accessLength: access?.length || 0,
        cookies: document.cookie, // 쿠키 상태 확인
      });

      // 새로운 액세스 토큰을 메모리에 저장 (refresh token은 httpOnly 쿠키에만 저장)
      console.log('🔑 [TOKEN_MANAGER] AuthStore에 새 액세스 토큰 저장');
      const authStore = useAuthStore.getState();
      authStore.setAccessToken(access);
      console.log('🔑 [TOKEN_MANAGER] 액세스 토큰 저장 완료');

      return access;
    } catch (error) {
      const apiError = error as ApiError;
      console.error('🔑 [TOKEN_MANAGER] 토큰 갱신 실패:', {
        error: apiError.message,
        status: apiError.status,
        retryCount,
        maxRetries,
      });

      // 401 에러인 경우 리프레시 토큰도 만료된 것으로 간주
      if (apiError.status === 401) {
        console.log('🔑 [TOKEN_MANAGER] 401 에러 - 리프레시 토큰 만료, 토큰 정리');
        this.clearTokens();
        throw new Error('리프레시 토큰이 만료되었습니다. 다시 로그인해주세요.');
      }

      // 재시도 가능한 에러인 경우 재시도
      if (retryCount < maxRetries && this._isRetryableError(apiError)) {
        const delayMs = Math.pow(2, retryCount) * 1000;
        console.log('🔑 [TOKEN_MANAGER] 재시도 가능한 에러, 지연 후 재시도:', {
          delayMs,
          nextRetryCount: retryCount + 1,
        });
        await this._delay(delayMs); // 지수 백오프
        return this._performTokenRefresh(retryCount + 1, maxRetries);
      }

      console.log('🔑 [TOKEN_MANAGER] 재시도 불가능한 에러, 에러 throw');
      throw error;
    }
  }

  /**
   * 재시도 가능한 에러인지 확인
   */
  private _isRetryableError(error: unknown): boolean {
    const status = (error as ApiError)?.status;
    if (status === undefined || status === 0) return true; // 네트워크/페치 에러
    return [408, 429, 500, 502, 503, 504].includes(status);
  }

  /**
   * 지연 함수
   */
  private _delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * 토큰 정리
   */
  clearTokens(): void {
    if (this.isClearing) {
      return; // 이미 정리 중이면 중복 실행 방지
    }

    this.isClearing = true;
    console.log('🔑 [TOKEN_MANAGER] 토큰 정리 시작');
    useAuthStore.getState().clearAuth();
    console.log('🔑 [TOKEN_MANAGER] 토큰 정리 완료');

    // 정리 완료 후 플래그 리셋 (다음 정리를 위해)
    setTimeout(() => {
      this.isClearing = false;
    }, 100);
  }

  /**
   * 유효한 액세스 토큰 가져오기 (필요시 자동 갱신)
   */
  async getValidAccessToken(): Promise<string | null> {
    // 토큰이 유효한 경우 바로 반환
    if (this.isTokenValid()) {
      return this.getAccessToken();
    }

    // 토큰이 만료된 경우 갱신 시도
    try {
      return await this.refreshAccessToken();
    } catch (error) {
      console.error('토큰 갱신 실패:', error);
      this.clearTokens();
      return null;
    }
  }
}

// 싱글톤 인스턴스 내보내기
export const tokenManager = TokenManager.getInstance();

// 편의 함수들
export const getAccessToken = () => tokenManager.getAccessToken();
export const isTokenValid = () => tokenManager.isTokenValid();
export const refreshAccessToken = (options?: TokenRefreshOptions) =>
  tokenManager.refreshAccessToken(options);
export const getValidAccessToken = () => tokenManager.getValidAccessToken();
export const clearTokens = () => tokenManager.clearTokens();
