import apiClient from '@/shared/lib/apiClient';

/**
 * 인증 관련 API 모듈
 *
 * @description
 * - JWT 토큰 관리
 * - 기본 인증 (로그인, 로그아웃, 사용자 정보)
 * - 비밀번호 관리
 * - 회원가입 (OTP 기반)
 * - 비밀번호 재설정 (OTP 기반)
 */

// ============================================================================
// 공통 타입 정의
// ============================================================================

/**
 * API 응답 기본 구조
 */
export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  success?: boolean;
}

/**
 * 사용자 정보 타입
 */
export interface User {
  pk: number;
  email: string;
  name: string;
  first_name: string;
  last_name: string;
}

/**
 * JWT 토큰 응답 타입
 */
export interface TokenResponse {
  access: string;
  refresh: string;
  user: User;
}

/**
 * 일반 메시지 응답 타입
 */
export interface MessageResponse {
  detail: string;
}

// ============================================================================
// JWT 토큰 관리 API
// ============================================================================

/**
 * 토큰 갱신
 * POST /auth/token/refresh/
 */
export const refreshTokenApi = async (refresh: string): Promise<{ access: string }> => {
  const response = await apiClient.post('/auth/token/refresh/', { refresh });
  return response.data;
};

/**
 * 토큰 검증
 * POST /auth/token/verify/
 */
export const verifyTokenApi = async (token: string): Promise<object> => {
  const response = await apiClient.post('/auth/token/verify/', { token });
  return response.data;
};

// ============================================================================
// 기본 인증 API
// ============================================================================

/**
 * 로그인
 * POST /auth/login/
 */
export const loginApi = async (data: {
  email: string;
  password: string;
}): Promise<TokenResponse> => {
  const response = await apiClient.post('/auth/login/', data);
  return response.data;
};

/**
 * 로그아웃
 * POST /auth/logout/
 */
export const logoutApi = async (refresh: string): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/logout/', { refresh });
  return response.data;
};

/**
 * 사용자 정보 조회
 * GET /auth/user/
 */
export const getUserApi = async (): Promise<User> => {
  const response = await apiClient.get('/auth/user/');
  return response.data;
};

/**
 * 사용자 정보 수정
 * PUT/PATCH /auth/user/
 */
export const updateUserApi = async (data: Partial<User>): Promise<User> => {
  const response = await apiClient.patch('/auth/user/', data);
  return response.data;
};

// ============================================================================
// 비밀번호 관리 API
// ============================================================================

/**
 * 비밀번호 변경
 * POST /auth/password/change/
 */
export const changePasswordApi = async (data: {
  new_password1: string;
  new_password2: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/password/change/', data);
  return response.data;
};

/**
 * 비밀번호 재설정 요청
 * POST /auth/password/reset/
 */
export const requestPasswordResetApi = async (data: {
  email: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/password/reset/', data);
  return response.data;
};

/**
 * 비밀번호 재설정 확인
 * POST /auth/password/reset/confirm/
 */
export const confirmPasswordResetApi = async (data: {
  uid: string;
  token: string;
  new_password1: string;
  new_password2: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/password/reset/confirm/', data);
  return response.data;
};

// ============================================================================
// 회원가입 API (OTP 기반)
// ============================================================================

/**
 * 이메일 중복 체크
 * POST /auth/signup/email/check/
 */
export const checkEmailApi = async (data: { email: string }): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/signup/email/check/', data);
  return response.data;
};

/**
 * 회원가입 OTP 요청
 * POST /auth/signup/otp/request/
 */
export const requestSignupOtpApi = async (data: { email: string }): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/signup/otp/request/', data);
  return response.data;
};

/**
 * 회원가입 OTP 검증
 * POST /auth/signup/otp/verify/
 */
export const verifySignupOtpApi = async (data: {
  email: string;
  code: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/signup/otp/verify/', data);
  return response.data;
};

/**
 * 회원가입 완료
 * POST /auth/signup/otp/complete/
 */
export const completeSignupApi = async (data: {
  email: string;
  password1: string;
  password2: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/signup/otp/complete/', data);
  return response.data;
};

// ============================================================================
// 비밀번호 재설정 API (OTP 기반)
// ============================================================================

/**
 * 비밀번호 재설정 OTP 요청
 * POST /auth/password/reset/otp/request/
 */
export const requestPasswordResetOtpApi = async (data: {
  email: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/password/reset/otp/request/', data);
  return response.data;
};

/**
 * 비밀번호 재설정 OTP 검증
 * POST /auth/password/reset/otp/verify/
 */
export const verifyPasswordResetOtpApi = async (data: {
  email: string;
  code: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/password/reset/otp/verify/', data);
  return response.data;
};

/**
 * 비밀번호 재설정 완료
 * POST /auth/password/reset/otp/complete/
 */
export const completePasswordResetApi = async (data: {
  email: string;
  new_password1: string;
  new_password2: string;
}): Promise<MessageResponse> => {
  const response = await apiClient.post('/auth/password/reset/otp/complete/', data);
  return response.data;
};
