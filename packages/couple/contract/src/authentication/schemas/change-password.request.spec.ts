import { PASSWORD_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ChangePasswordRequestSchema } from './change-password.request';

const CURRENT = 'correct horse battery';
const NEW = 'a brand new passphrase';

describe('Feature: the passwords sent to change mine', () => {
    describe('Scenario: a current and a new password', () => {
        it('accepts them as typed, surrounding spaces included', () => {
            expect(
                ChangePasswordRequestSchema.parse({
                    currentPassword: ` ${CURRENT} `,
                    newPassword: ` ${NEW} `,
                }),
            ).toEqual({
                currentPassword: ` ${CURRENT} `,
                newPassword: ` ${NEW} `,
            });
        });
    });

    describe('Scenario: a short new password', () => {
        it('accepts it, the domain applying the policy (R2)', () => {
            expect(
                ChangePasswordRequestSchema.safeParse({
                    currentPassword: CURRENT,
                    newPassword: 'short',
                }).success,
            ).toBe(true);
        });
    });

    describe('Scenario: unusable passwords', () => {
        it.each([
            ['a missing current password', { newPassword: NEW }],
            [
                'an empty current password',
                { currentPassword: '', newPassword: NEW },
            ],
            [
                'a current password longer than the bound',
                {
                    currentPassword: 'a'.repeat(PASSWORD_MAX_LENGTH + 1),
                    newPassword: NEW,
                },
            ],
            ['a missing new password', { currentPassword: CURRENT }],
            [
                'an empty new password',
                { currentPassword: CURRENT, newPassword: '' },
            ],
            [
                'a new password longer than the bound',
                {
                    currentPassword: CURRENT,
                    newPassword: 'a'.repeat(PASSWORD_MAX_LENGTH + 1),
                },
            ],
        ])('rejects %s', (_label, body) => {
            expect(ChangePasswordRequestSchema.safeParse(body).success).toBe(
                false,
            );
        });
    });
});
