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
  // src/auth/constants/auth.uiTexts.ts

  EMAIL_VERIFICATION_BUTTON: '인증번호 확인',
  EMAIL_VERIFICATION_BUTTON_LOADING: '인증번호 확인 중...',
  EMAIL_VERIFICATION_RESEND_BUTTON: '인증번호 재전송',
  EMAIL_VERIFICATION_RESEND_BUTTON_LOADING: '재전송 중...',
  BACK_TO_PREVIOUS_STEP_BUTTON: '이전 단계로',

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
  EMAIL_VERIFICATION_PLACEHOLDER: '123456',

  // 메시지들
  EMAIL_VERIFICATION_SENT_MESSAGE: '{email}로 인증번호를 전송했습니다.',

  PASSWORD_RESET_PROGRESS_ARIA_LABEL: '비밀번호 재생성 진행 상황: {currentStep}단계 중 2단계',
  LOGIN_PAGE_LINK_ARIA_LABEL: '로그인 페이지로 이동',

  // 개발 환경 메시지들
  SIGNUP_SUCCESS_MESSAGE: '회원가입이 완료되었습니다!',
  SIGNUP_DEBUG_MESSAGE: '회원가입 제출됨',

  // 비밀번호 조건 설명
  PASSWORD_REQUIREMENTS: ['최소 15자 이상', '대소문자, 숫자, 특수문자 조합'],
} as const;

// 타입 정의
export type AuthUiTexts = typeof AUTH_UI_TEXTS;
