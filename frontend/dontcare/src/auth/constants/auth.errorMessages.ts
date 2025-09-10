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
  NAME_INVALID: '이름은 한글, 영문, 공백만 입력 가능합니다.',

  // 이메일 인증 관련
  EMAIL_VERIFICATION_REQUIRED: '이메일 인증번호를 입력해주세요.',
  EMAIL_VERIFICATION_INVALID: '인증번호는 6자리 숫자입니다.',

  // 비밀번호 확인 관련
  PASSWORD_CONFIRM_REQUIRED: '비밀번호 확인을 입력해주세요.',
  PASSWORD_CONFIRM_MISMATCH: '비밀번호가 일치하지 않습니다.',
} as const;
