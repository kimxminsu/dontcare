export const AUTH_API_MESSAGES = {
  // API 에러 메시지들
  SEND_VERIFICATION_CODE_FAILED: '인증번호 전송에 실패했습니다.',
  SEND_VERIFICATION_CODE_FAILED_DETAILED:
    '인증번호 전송에 실패했습니다. 이메일 주소를 확인해주세요.',
  RESET_PASSWORD_FAILED: '비밀번호 재생성에 실패했습니다.',
  RESET_PASSWORD_FAILED_DETAILED: '비밀번호 재생성에 실패했습니다. 인증번호를 확인해주세요.',
  NETWORK_ERROR: '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  UNKNOWN_ERROR: '알 수 없는 오류가 발생했습니다.',

  // API 성공 메시지들
  SIGNUP_SUCCESS: '회원가입이 완료되었습니다!',
  PASSWORD_RESET_SUCCESS: '비밀번호가 성공적으로 재생성되었습니다.',

  // 개발 환경 메시지들
  SIGNUP_DEBUG: '회원가입 제출됨',
  SIGNUP_ERROR_DEBUG: '회원가입 오류:',

  // 클라이언트 에러 메시지들
  EMAIL_VERIFICATION_INFO_MISSING: '이메일 인증 정보가 없습니다. 처음부터 다시 시도해주세요.',
  EMAIL_INFO_MISSING: '이메일 정보가 없습니다.',
  VERIFICATION_CODE_SEND_ERROR: '인증번호 전송 중 오류가 발생했습니다.',
  PASSWORD_RESET_ERROR: '비밀번호 재생성 중 오류가 발생했습니다.',
  VERIFICATION_CODE_RESEND_ERROR: '인증번호 재전송 중 오류가 발생했습니다.',
  SIGNUP_ERROR: '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.',
} as const;

// 타입 정의
export type AuthApiMessages = typeof AUTH_API_MESSAGES;
