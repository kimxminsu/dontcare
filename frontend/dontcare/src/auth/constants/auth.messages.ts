/**
 * 인증 관련 API 메시지 상수
 */
export const AUTH_API_MESSAGES = {
  // API 에러 메시지들
  SEND_VERIFICATION_CODE_FAILED: '인증번호 전송에 실패했습니다.',
  SEND_VERIFICATION_CODE_FAILED_DETAILED:
    '인증번호 전송에 실패했습니다. 이메일 주소를 확인해주세요.',
  RESET_PASSWORD_FAILED: '비밀번호 재설정에 실패했습니다.',
  RESET_PASSWORD_FAILED_DETAILED: '비밀번호 재설정에 실패했습니다. 인증번호를 확인해주세요.',
  NETWORK_ERROR: '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  UNKNOWN_ERROR: '알 수 없는 오류가 발생했습니다.',

  // API 성공 메시지들
  SIGNUP_SUCCESS: '회원가입이 완료되었습니다!',
  PASSWORD_RESET_SUCCESS: '비밀번호가 성공적으로 재설정되었습니다.',

  // 개발 환경 메시지들
  SIGNUP_DEBUG: '회원가입 제출됨',
  SIGNUP_ERROR_DEBUG: '회원가입 오류:',

  // 클라이언트 에러 메시지들
  EMAIL_VERIFICATION_INFO_MISSING: '이메일 인증 정보가 없습니다. 처음부터 다시 시도해주세요.',
  EMAIL_INFO_MISSING: '이메일 정보가 없습니다.',
  VERIFICATION_CODE_SEND_ERROR: '인증번호 전송 중 오류가 발생했습니다.',
  PASSWORD_RESET_ERROR: '비밀번호 재설정 중 오류가 발생했습니다.',
  VERIFICATION_CODE_RESEND_ERROR: '인증번호 재전송 중 오류가 발생했습니다.',
  SIGNUP_ERROR: '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.',
} as const;

/**
 * 인증 관련 에러 메시지 상수
 */
export const AUTH_ERROR_MESSAGES = {
  // 이메일 관련
  EMAIL_INVALID: '유효한 이메일 주소를 입력해주세요.',
  EMAIL_REQUIRED: '이메일을 입력해주세요.',

  // 비밀번호 관련
  PASSWORD_REQUIRED: '비밀번호를 입력해주세요.',
  PASSWORD_INVALID: '비밀번호가 요구사항을 만족하지 않습니다.',

  // 이름 관련
  NAME_REQUIRED: '이름을 입력해주세요.',
  NAME_TOO_SHORT: '이름은 최소 2자 이상이어야 합니다.',
  NAME_TOO_LONG: '이름은 최대 50자까지 입력 가능합니다.',
  NAME_INVALID: '이름은 한글만 입력 가능합니다.',

  // 이메일 인증 관련
  EMAIL_VERIFICATION_REQUIRED: '이메일 인증번호를 입력해주세요.',
  EMAIL_VERIFICATION_INVALID: '인증번호는 6자리 숫자입니다.',

  // 비밀번호 확인 관련
  PASSWORD_CONFIRM_REQUIRED: '비밀번호 확인을 입력해주세요.',
  PASSWORD_CONFIRM_MISMATCH: '비밀번호가 일치하지 않습니다.',
} as const;

/**
 * 인증 관련 UI 텍스트 상수
 */
export const AUTH_UI_TEXTS = {
  // 카드 제목들
  LOGIN_TITLE: '로그인',
  SIGNUP_TITLE: '회원가입',
  PASSWORD_RESET_TITLE: '비밀번호 재생성',

  // 카드 설명들
  LOGIN_DESCRIPTION: '계속하려면 로그인하세요.',
  SIGNUP_DESCRIPTION: '계정을 생성하여 서비스를 이용해보세요',
  PASSWORD_RESET_DESCRIPTION_STEP1: '이메일 인증을 통해 본인 확인을 진행해주세요.',
  PASSWORD_RESET_DESCRIPTION_STEP2: '새로운 비밀번호를 입력해주세요.',

  // 버튼 텍스트들
  LOGIN_BUTTON: '로그인',
  SIGNUP_BUTTON: '회원가입',
  SIGNUP_BUTTON_LOADING: '가입 중...',
  PASSWORD_RESET_BUTTON: '비밀번호 재생성',
  PASSWORD_RESET_BUTTON_LOADING: '비밀번호 재생성 중...',
  EMAIL_VERIFICATION_BUTTON: '인증번호 확인',
  EMAIL_VERIFICATION_BUTTON_LOADING: '인증번호 확인 중...',
  EMAIL_VERIFICATION_RESEND_BUTTON: '인증번호 재전송',
  EMAIL_VERIFICATION_RESEND_BUTTON_LOADING: '재전송 중...',
  BACK_TO_PREVIOUS_STEP_BUTTON: '이전 단계로',

  // 새로운 버튼 텍스트들
  OTP_SEND_BUTTON: '인증 발송',
  OTP_SEND_BUTTON_LOADING: '발송 중...',
  OTP_RESEND_BUTTON: '재발송',
  OTP_RESEND_BUTTON_LOADING: '재발송 중...',
  OTP_VERIFY_BUTTON: '인증',
  OTP_VERIFY_BUTTON_LOADING: '인증 중...',

  // 링크 텍스트들
  SIGNUP_LINK: '회원가입',
  LOGIN_LINK: '로그인',
  PASSWORD_RESET_LINK: '비밀번호 초기화',

  // 링크 설명 텍스트들
  NO_ACCOUNT_TEXT: '계정이 없으신가요?',
  HAVE_ACCOUNT_TEXT: '이미 계정이 있으신가요?',
  FORGOT_PASSWORD_TEXT: '비밀번호를 잊으셨나요?',
  REMEMBER_PASSWORD_TEXT: '비밀번호를 기억하시나요?',

  // 입력 필드 라벨들
  EMAIL_LABEL: '이메일',
  PASSWORD_LABEL: '비밀번호',
  CONFIRM_PASSWORD_LABEL: '비밀번호 확인',
  NAME_LABEL: '이름',
  EMAIL_VERIFICATION_LABEL: '이메일 인증번호',

  // 입력 필드 플레이스홀더들
  EMAIL_PLACEHOLDER: 'email@example.com',
  PASSWORD_PLACEHOLDER: '비밀번호를 입력하세요',
  CONFIRM_PASSWORD_PLACEHOLDER: '비밀번호를 다시 입력하세요',
  NAME_PLACEHOLDER: '홍길동',
  EMAIL_VERIFICATION_PLACEHOLDER: 'OTP를 입력해주세요',

  // 메시지들
  EMAIL_VERIFICATION_SENT_MESSAGE: '{email}로 인증번호를 전송했습니다.',
  PASSWORD_RESET_PROGRESS_ARIA_LABEL: '비밀번호 재생성 진행 상황: {currentStep}단계 중 2단계',
  LOGIN_PAGE_LINK_ARIA_LABEL: '로그인 페이지로 이동',

  // 개발 환경 메시지들
  SIGNUP_SUCCESS_MESSAGE: '회원가입이 완료되었습니다!',
  SIGNUP_DEBUG_MESSAGE: '회원가입 제출됨',

  // 모달 관련 메시지들
  RESET_MODAL_TITLE: '인증 시도 횟수 초과',
  RESET_MODAL_MESSAGE: '인증번호 입력을 5회 실패하였습니다.\n처음부터 다시 시작해주세요.',
  RESET_MODAL_BUTTON: '다시 시작하기',

  // 회원가입 실패 모달 메시지들
  SIGNUP_FAILED_MODAL_TITLE: '회원가입 실패',
  SIGNUP_FAILED_MODAL_MESSAGE: '회원가입 처리 중 오류가 발생했습니다.\n다시 시도해주세요.',
  SIGNUP_FAILED_MODAL_BUTTON: '새로고침',

  // 상태 메시지들
  OTP_RESEND_COUNT_MESSAGE: '재발송 {count}/5회',
  OTP_VERIFY_ATTEMPT_MESSAGE: '인증 시도 {count}/5회',
  MAX_RESEND_REACHED_MESSAGE: '최대 재발송 횟수에 도달했습니다.',
  MAX_VERIFY_ATTEMPTS_REACHED_MESSAGE: '최대 인증 시도 횟수에 도달했습니다.',

  // 비밀번호 조건 설명
  PASSWORD_REQUIREMENTS: ['최소 15자 이상', '대소문자, 숫자, 특수문자 조합'],
} as const;

/**
 * 모달 에러 타입별 메시지 매핑
 */
export const MODAL_ERROR_MESSAGES = {
  'otp-verify-failed': {
    title: AUTH_UI_TEXTS.RESET_MODAL_TITLE,
    message: AUTH_UI_TEXTS.RESET_MODAL_MESSAGE,
    buttonText: AUTH_UI_TEXTS.RESET_MODAL_BUTTON,
  },
  'signup-complete-failed': {
    title: AUTH_UI_TEXTS.SIGNUP_FAILED_MODAL_TITLE,
    message: AUTH_UI_TEXTS.SIGNUP_FAILED_MODAL_MESSAGE,
    buttonText: AUTH_UI_TEXTS.SIGNUP_FAILED_MODAL_BUTTON,
  },
} as const;

// 타입 정의
export type AuthApiMessages = typeof AUTH_API_MESSAGES;
export type AuthErrorMessages = typeof AUTH_ERROR_MESSAGES;
export type AuthUiTexts = typeof AUTH_UI_TEXTS;
export type ModalErrorMessages = typeof MODAL_ERROR_MESSAGES;
export type ModalErrorType = keyof ModalErrorMessages;
