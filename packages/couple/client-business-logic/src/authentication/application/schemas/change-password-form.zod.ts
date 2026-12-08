import {
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';

// R8: the current password keeps the raw bounds of sign-in (R3), the new one follows R2 and differs from it; the API checks both again.
export const createChangePasswordFormSchema = (t: Translator) =>
    z
        .object({
            currentPassword: z
                .string()
                .min(1, t('form.currentPassword.errors.required'))
                .max(
                    PASSWORD_MAX_LENGTH,
                    t('form.currentPassword.errors.tooLong'),
                ),
            newPassword: z
                .string()
                .min(PASSWORD_MIN_LENGTH, t('form.newPassword.errors.tooShort'))
                .max(PASSWORD_MAX_LENGTH, t('form.newPassword.errors.tooLong')),
            newPasswordConfirmation: z.string(),
        })
        .refine((form) => form.newPassword !== form.currentPassword, {
            error: t('form.newPassword.errors.unchanged'),
            path: ['newPassword'],
        })
        .refine((form) => form.newPasswordConfirmation === form.newPassword, {
            error: t('form.newPasswordConfirmation.errors.mismatch'),
            path: ['newPasswordConfirmation'],
        });

export type ChangePasswordForm = z.infer<
    ReturnType<typeof createChangePasswordFormSchema>
>;
