import {
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { createChangePasswordFormSchema } from './change-password-form.zod';

const schema = createChangePasswordFormSchema((key) => `translated:${key}`);

const NEW_PASSWORD = 'a brand new passphrase';

const aValidForm = (overrides: Record<string, string> = {}) => ({
    currentPassword: 'short',
    newPassword: NEW_PASSWORD,
    newPasswordConfirmation: NEW_PASSWORD,
    ...overrides,
});

const withNewPassword = (newPassword: string) =>
    aValidForm({ newPassword, newPasswordConfirmation: newPassword });

const messagesOf = (form: Record<string, string>): readonly string[] => {
    const parsed = schema.safeParse(form);
    return parsed.success ? [] : parsed.error.issues.map((i) => i.message);
};

describe('Feature: the password change form checks what the partner typed', () => {
    describe('Scenario: R8, the current password and a new one confirmed', () => {
        it('accepts them, a short current password included (R3)', () => {
            expect(schema.parse(aValidForm())).toEqual(aValidForm());
        });

        it('accepts a new password of exactly the R2 bounds', () => {
            expect(
                messagesOf(withNewPassword('a'.repeat(PASSWORD_MIN_LENGTH))),
            ).toEqual([]);
            expect(
                messagesOf(withNewPassword('a'.repeat(PASSWORD_MAX_LENGTH))),
            ).toEqual([]);
        });
    });

    describe('Scenario: decision 0031, a field to correct', () => {
        it.each([
            [
                'an empty current password',
                aValidForm({ currentPassword: '' }),
                'form.currentPassword.errors.required',
            ],
            [
                'a current password longer than the bound',
                aValidForm({
                    currentPassword: 'a'.repeat(PASSWORD_MAX_LENGTH + 1),
                }),
                'form.currentPassword.errors.tooLong',
            ],
            [
                'a new password shorter than R2',
                withNewPassword('a'.repeat(PASSWORD_MIN_LENGTH - 1)),
                'form.newPassword.errors.tooShort',
            ],
            [
                'a new password longer than R2',
                withNewPassword('a'.repeat(PASSWORD_MAX_LENGTH + 1)),
                'form.newPassword.errors.tooLong',
            ],
            [
                'a new password equal to the current one',
                aValidForm({ currentPassword: NEW_PASSWORD }),
                'form.newPassword.errors.unchanged',
            ],
            [
                'a confirmation that differs from the new password',
                aValidForm({
                    newPasswordConfirmation: 'a brand new passphrasE',
                }),
                'form.newPasswordConfirmation.errors.mismatch',
            ],
        ])('shows the translated message for %s', (_label, form, key) => {
            expect(messagesOf(form)).toEqual([`translated:${key}`]);
        });
    });

    it('puts each message under its field', () => {
        const parsed = schema.safeParse(
            aValidForm({ newPasswordConfirmation: '' }),
        );
        expect(
            parsed.success === false && parsed.error.issues[0]?.path,
        ).toEqual(['newPasswordConfirmation']);
    });
});
