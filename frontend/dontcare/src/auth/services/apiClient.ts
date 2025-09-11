import { PasswordResetError, type ResetPasswordData } from '@/auth/types/auth.types';
import { AUTH_API_MESSAGES } from '@/auth/constants/auth.messages';
import { AUTH_ENDPOINTS, AUTH_CONFIG } from '@/auth/constants/auth.config';

// 공통 API 클라이언트
class AuthApiClient {
  private async makeRequest<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
    let timeoutId: NodeJS.Timeout | undefined;
    try {
      const controller = new AbortController();
      timeoutId = setTimeout(() => controller.abort(), AUTH_CONFIG.REQUEST_TIMEOUT);
      const response = await fetch(`${AUTH_CONFIG.API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...AUTH_CONFIG.DEFAULT_HEADERS,
          ...(options.headers as Record<string, string>),
        },
        signal: options.signal ?? controller.signal,
      });
      clearTimeout(timeoutId);
      timeoutId = undefined;

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new PasswordResetError(
          errorData.detail || errorData.message || AUTH_API_MESSAGES.UNKNOWN_ERROR,
          'NETWORK_ERROR',
          response.status,
        );
      }

      // 빈 응답(204)이나 비-JSON 응답을 우아하게 처리하기 위해 원시 텍스트로 읽기
      const rawText = await response.text();
      if (!rawText) {
        // 빈 응답 본문을 성공으로 처리 (일반적인 204 No Content 응답)
        return {} as T;
      }

      let result: T;
      try {
        result = JSON.parse(rawText) as T;
      } catch {
        // 비-JSON 응답: 네트워크 에러로 에스컬레이션
        throw new PasswordResetError(AUTH_API_MESSAGES.UNKNOWN_ERROR, 'NETWORK_ERROR');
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

  // 기존 비밀번호 재설정 관련 메서드들
  async sendVerificationCode(email: string): Promise<void> {
    await this.makeRequest(AUTH_ENDPOINTS.SEND_VERIFICATION_CODE, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(data: ResetPasswordData): Promise<void> {
    await this.makeRequest(AUTH_ENDPOINTS.RESET_PASSWORD, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // 회원가입 관련 API 메서드들
  async checkEmailDuplicate(email: string): Promise<{ detail: string }> {
    return this.makeRequest<{ detail: string }>(AUTH_ENDPOINTS.SIGNUP_EMAIL_CHECK, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async requestSignupOtp(email: string): Promise<{ detail: string }> {
    return this.makeRequest<{ detail: string }>(AUTH_ENDPOINTS.SIGNUP_OTP_REQUEST, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifySignupOtp(email: string, code: string): Promise<{ detail: string }> {
    return this.makeRequest<{ detail: string }>(AUTH_ENDPOINTS.SIGNUP_OTP_VERIFY, {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  }

  async completeSignup(
    email: string,
    password1: string,
    password2: string,
  ): Promise<{ detail: string }> {
    return this.makeRequest<{ detail: string }>(AUTH_ENDPOINTS.SIGNUP_OTP_COMPLETE, {
      method: 'POST',
      body: JSON.stringify({ email, password1, password2 }),
    });
  }
}

export const authApiClient = new AuthApiClient();
