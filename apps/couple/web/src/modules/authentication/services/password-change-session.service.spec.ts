import { ChangePasswordUseCase } from '@cocooning/couple-client-business-logic/authentication';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_SESSION,
    FakeAuthenticationGateway,
} from '@cocooning/couple-client-business-logic/testing';
import { SESSION_COOKIE_NAME } from '@cocooning/couple-contract/authentication';
import {
    type PasswordChangeSessionContext,
    renewPasswordChangeSession,
} from './password-change-session.service';

const FORM = {
    currentPassword: 'correct horse battery',
    newPassword: 'staple battery horse',
    newPasswordConfirmation: 'staple battery horse',
};
const WRONG_PASSWORD = {
    code: ApiErrorCodeEnum.UNAUTHORIZED,
    message: 'Invalid credentials',
    backendCode: 'AUTHENTICATION_CREDENTIALS_INVALID',
};

describe('Feature: a new session for this phone after a password change (R8)', () => {
    let gateway: FakeAuthenticationGateway;
    let context: PasswordChangeSessionContext;

    beforeEach(() => {
        gateway = new FakeAuthenticationGateway();
        context = {
            t: (key) => key,
            changePassword: new ChangePasswordUseCase(gateway),
            secure: true,
        };
    });

    describe('Scenario: the API accepts the change', () => {
        it('sends the current and the new password, never the confirmation', async () => {
            await renewPasswordChangeSession(FORM, context);

            expect(gateway.calls).toEqual([
                {
                    operation: 'changePassword',
                    request: {
                        currentPassword: FORM.currentPassword,
                        newPassword: FORM.newPassword,
                    },
                },
            ]);
        });

        it('gives the HttpOnly cookie of the new session', async () => {
            expect(await renewPasswordChangeSession(FORM, context)).toEqual({
                success: true,
                value: {
                    name: SESSION_COOKIE_NAME,
                    value: A_SESSION.sessionToken,
                    options: {
                        httpOnly: true,
                        secure: true,
                        sameSite: 'lax',
                        path: '/',
                        expires: new Date(A_SESSION.sessionExpiresAt),
                    },
                },
            });
        });
    });

    describe('Scenario: an input that skipped the form', () => {
        it.each([
            [
                'a confirmation that differs',
                { ...FORM, newPasswordConfirmation: 'something else entirely' },
            ],
            ['a new password too short', { ...FORM, newPassword: 'short' }],
            ['not an object', 'password'],
        ])('refuses %s without calling the API', async (_, input) => {
            expect(await renewPasswordChangeSession(input, context)).toEqual({
                success: false,
                error: expect.objectContaining({
                    code: ApiErrorCodeEnum.VALIDATION_ERROR,
                }),
            });
            expect(gateway.calls).toEqual([]);
        });
    });

    describe('Scenario: the API refuses the current password', () => {
        it('gives the refusal unchanged', async () => {
            gateway.givenPasswordChangeRefusal(WRONG_PASSWORD);

            expect(await renewPasswordChangeSession(FORM, context)).toEqual({
                success: false,
                error: WRONG_PASSWORD,
            });
        });
    });
});
