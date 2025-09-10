import type { ApiResponse } from '@/auth/types/auth.types';
import { PasswordResetError } from '@/auth/types/auth.types';
import { AUTH_API_MESSAGES } from '@/auth/constants/auth.apiMessages';

// 공통 API 클라이언트
class AuthApiClient {
  private async makeRequest<T = unknown>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10_000); // 기본 10초
      const response = await fetch(endpoint, {
        ...options,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(options.headers as Record<string, string>),
        },
        signal: options.signal ?? controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new PasswordResetError(
          errorData.message || AUTH_API_MESSAGES.UNKNOWN_ERROR,
          'NETWORK_ERROR',
        );
      }

      // 빈 응답(204)이나 비-JSON 응답을 우아하게 처리하기 위해 원시 텍스트로 읽기
      const rawText = await response.text();
      if (!rawText) {
        // 빈 응답 본문을 성공으로 처리 (일반적인 204 No Content 응답)
        return { success: true } as ApiResponse<T>;
      }

      let result: ApiResponse<T>;
      try {
        result = JSON.parse(rawText) as ApiResponse<T>;
      } catch {
        // 비-JSON 응답: 네트워크 에러로 에스컬레이션
        throw new PasswordResetError(AUTH_API_MESSAGES.UNKNOWN_ERROR, 'NETWORK_ERROR');
      }

      if (!result.success) {
        throw new PasswordResetError(
          result.message || AUTH_API_MESSAGES.UNKNOWN_ERROR,
          'NETWORK_ERROR',
        );
      }

      return result;
    } catch (error) {
      if (error instanceof PasswordResetError) {
        throw error;
      }

      // 네트워크 에러나 기타 예상치 못한 에러
      throw new PasswordResetError(AUTH_API_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
    }
  }

  async sendVerificationCode(email: string): Promise<void> {
    await this.makeRequest('/auth/send-verification-code', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(data: unknown): Promise<void> {
    await this.makeRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const authApiClient = new AuthApiClient();
