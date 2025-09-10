import { z } from 'zod';
import { AUTH_ERROR_MESSAGES } from '@/auth/constants/auth.errorMessages';

export const emailSchema = z.email({ message: AUTH_ERROR_MESSAGES.EMAIL_INVALID });

// 비밀번호 복잡성 검증 패턴
const PASSWORD_PATTERNS = {
  LOWERCASE: /[a-z]/,
  UPPERCASE: /[A-Z]/,
  DIGIT: /[0-9]/,
  SPECIAL: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
} as const;

export const passwordSchema = z
  .string()
  .min(15, { message: AUTH_ERROR_MESSAGES.PASSWORD_INVALID })
  .refine((val) => PASSWORD_PATTERNS.LOWERCASE.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_INVALID,
  })
  .refine((val) => PASSWORD_PATTERNS.UPPERCASE.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_INVALID,
  })
  .refine((val) => PASSWORD_PATTERNS.DIGIT.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_INVALID,
  })
  .refine((val) => PASSWORD_PATTERNS.SPECIAL.test(val), {
    message: AUTH_ERROR_MESSAGES.PASSWORD_INVALID,
  });

// 로그인용 비밀번호 검증 (최소한의 검증)
export const passwordLoginSchema = z
  .string()
  .min(1, { message: AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED });

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordLoginSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// 회원가입용 스키마들
export const nameSchema = z
  .string()
  .min(1, { message: AUTH_ERROR_MESSAGES.NAME_REQUIRED })
  .min(2, { message: AUTH_ERROR_MESSAGES.NAME_TOO_SHORT })
  .max(50, { message: AUTH_ERROR_MESSAGES.NAME_TOO_LONG })
  .regex(/^[가-힣\s]+$/, { message: AUTH_ERROR_MESSAGES.NAME_INVALID })
  .transform((val) => val.trim());

export const emailVerificationSchema = z
  .string()
  .min(1, { message: AUTH_ERROR_MESSAGES.EMAIL_VERIFICATION_REQUIRED })
  .regex(/^\d{6}$/, { message: AUTH_ERROR_MESSAGES.EMAIL_VERIFICATION_INVALID });

export const confirmPasswordSchema = z
  .string()
  .min(1, { message: AUTH_ERROR_MESSAGES.PASSWORD_CONFIRM_REQUIRED });

export const signupSchema = z
  .object({
    email: emailSchema,
    emailVerification: emailVerificationSchema,
    name: nameSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_ERROR_MESSAGES.PASSWORD_CONFIRM_MISMATCH,
    path: ['confirmPassword'],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

// 비밀번호 재생성 폼 스키마들
export const passwordResetStep1Schema = z.object({
  email: emailSchema,
  emailVerification: emailVerificationSchema,
});

export const passwordResetStep2Schema = z
  .object({
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_ERROR_MESSAGES.PASSWORD_CONFIRM_MISMATCH,
    path: ['confirmPassword'],
  });

export const passwordResetSchema = z
  .object({
    email: emailSchema,
    emailVerification: emailVerificationSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_ERROR_MESSAGES.PASSWORD_CONFIRM_MISMATCH,
    path: ['confirmPassword'],
  });

export type PasswordResetStep1Values = z.infer<typeof passwordResetStep1Schema>;
export type PasswordResetStep2Values = z.infer<typeof passwordResetStep2Schema>;
export type PasswordResetFormValues = z.infer<typeof passwordResetSchema>;
