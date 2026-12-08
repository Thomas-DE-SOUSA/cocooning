import type { z } from 'zod';
import { SignInResponseSchema } from './sign-in.response';

// The new session of this phone, the body of a sign-in: the Next server sets the cookie from it the same way (R8).
export const ChangePasswordResponseSchema = SignInResponseSchema;

export type ChangePasswordResponse = z.infer<
    typeof ChangePasswordResponseSchema
>;
