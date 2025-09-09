import { z } from 'zod';
import { AUTH_ERROR_MESSAGES } from '@/auth/constants/errorMessages';

export const emailSchema = z.email({ error: AUTH_ERROR_MESSAGES.EMAIL_INVALID });

export const passwordSchema = z
  .string()
  .min(15, { error: AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT })
  /*
  .refine((val) => /[a-z]/.test(val), {
    error: AUTH_ERROR_MESSAGES.PASSWORD_COMPLEXITY,
  })
  .refine((val) => /[A-Z]/.test(val), {
    error: AUTH_ERROR_MESSAGES.PASSWORD_COMPLEXITY,
  })
  .refine((val) => /[0-9]/.test(val), {
    error: AUTH_ERROR_MESSAGES.PASSWORD_COMPLEXITY,
  })
  .refine((val) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val), {
    error: AUTH_ERROR_MESSAGES.PASSWORD_COMPLEXITY,
  });
  */
  .refine(
    (val) =>
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(val),
    { error: AUTH_ERROR_MESSAGES.PASSWORD_COMPLEXITY },
  );

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;
