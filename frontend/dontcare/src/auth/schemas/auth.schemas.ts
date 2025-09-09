import { z } from 'zod';
import { AUTH_ERROR_MESSAGES } from '@/auth/constants/auth.errorMessages';

export const emailSchema = z.email({ error: AUTH_ERROR_MESSAGES.EMAIL_INVALID });

// 비밀번호 복잡성 검증 패턴
const PASSWORD_PATTERNS = {
  LOWERCASE: /[a-z]/,
  UPPERCASE: /[A-Z]/,
  DIGIT: /[0-9]/,
  SPECIAL: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
} as const;

export const passwordSchema = z
  .string()
  .min(15, { message: AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT })
  .refine((val) => PASSWORD_PATTERNS.LOWERCASE.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_MISSING_LOWERCASE,
  })
  .refine((val) => PASSWORD_PATTERNS.UPPERCASE.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_MISSING_UPPERCASE,
  })
  .refine((val) => PASSWORD_PATTERNS.DIGIT.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_MISSING_DIGIT,
  })
  .refine((val) => PASSWORD_PATTERNS.SPECIAL.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_MISSING_SPECIAL,
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;
