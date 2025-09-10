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
      const response = await fetch(endpoint, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new PasswordResetError(
          errorData.message || AUTH_API_MESSAGES.UNKNOWN_ERROR,
          'NETWORK_ERROR',
          response.status,
        );
      }

      const result: ApiResponse<T> = await response.json();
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
