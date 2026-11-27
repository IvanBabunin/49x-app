import { z } from 'zod';

const isEmail = (value: string) => z.email().safeParse(value).success;
// Spaces, dashes and brackets are how people type numbers; 8–15 digits covers E.164.
const isPhone = (value: string) => /^\+?\d{8,15}$/.test(value.replace(/[\s\-()]/g, ''));

// message is a translation key; FormInput shows it through t().
export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, { message: 'auth:errors.identifierRequired' })
    .refine((value) => (value.includes('@') ? isEmail(value) : isPhone(value)), {
      message: 'auth:errors.identifierInvalid',
    }),
  password: z.string().min(1, { message: 'auth:errors.passwordRequired' }),
});

export type LoginForm = z.infer<typeof loginSchema>;

/** The demo account of the mock server, offered on the sign-in screen. */
export const DEMO_LOGIN: LoginForm = { identifier: '+31 6 1234 5678', password: 'driver123' };
