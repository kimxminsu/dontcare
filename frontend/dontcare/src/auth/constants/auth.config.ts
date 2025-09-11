/**
 * 인증 관련 API 설정, 엔드포인트, 타입 상수
 */
export const AUTH_CONFIG = {
  // API 기본 URL (환경변수 우선, 없으면 기본값 사용)
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',

  // 요청 타임아웃 (10초)
  REQUEST_TIMEOUT: 10_000,

  // 기본 헤더
  DEFAULT_HEADERS: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
} as const;

/**
 * 인증 관련 API 엔드포인트 상수
 */
export const AUTH_ENDPOINTS = {
  // 비밀번호 재설정 관련
  SEND_VERIFICATION_CODE: '/auth/send-verification-code',
  RESET_PASSWORD: '/api/auth/reset-password',

  // 회원가입 관련
  SIGNUP_EMAIL_CHECK: '/auth/signup/email/check/',
  SIGNUP_OTP_REQUEST: '/auth/signup/otp/request/',
  SIGNUP_OTP_VERIFY: '/auth/signup/otp/verify/',
  SIGNUP_OTP_COMPLETE: '/auth/signup/otp/complete/',
} as const;

/**
 * 인증 관련 API 요청 타입 상수
 */
export const API_REQUEST_TYPES = {
  // 회원가입 관련
  SIGNUP_EMAIL_CHECK: 'signup-email-check',
  SIGNUP_OTP_REQUEST: 'signup-otp-request',
  SIGNUP_OTP_VERIFY: 'signup-otp-verify',
  SIGNUP_COMPLETE: 'signup-complete',

  // 로그인 관련
  LOGIN: 'login',

  // 비밀번호 재설정 관련
  PASSWORD_RESET: 'password-reset',
} as const;

// 타입 정의
export type AuthConfig = typeof AUTH_CONFIG;
export type AuthEndpoint = (typeof AUTH_ENDPOINTS)[keyof typeof AUTH_ENDPOINTS];
export type ApiRequestType = (typeof API_REQUEST_TYPES)[keyof typeof API_REQUEST_TYPES];
