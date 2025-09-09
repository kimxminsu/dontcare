import { z } from 'zod';

export const emailSchema = z.email({ message: '유효한 이메일 주소를 입력해주세요.' });

export const passwordSchema = z
  .string()
  .min(15, { message: '비밀번호는 최소 15자 이상이어야 합니다.' });

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;
