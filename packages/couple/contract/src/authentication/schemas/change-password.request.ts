import { PASSWORD_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// Raw bounds only, as at sign-in: the domain applies the policy to the new password (R2, R8) and checks the current one (R3).
export const ChangePasswordRequestSchema = z.object({
    currentPassword: z.string().min(1).max(PASSWORD_MAX_LENGTH),
    newPassword: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});

export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;
