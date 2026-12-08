import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { type ApiError, ApiErrorCodeEnum } from '../../../shared/api-error';
import {
    A_SESSION,
    FakeAuthenticationGateway,
} from '../../../testing/fake-authentication.gateway';
import { ChangePasswordUseCase } from './change-password.use-case';

const FORM = {
    currentPassword: 'correct horse battery staple',
    newPassword: 'a brand new passphrase',
    newPasswordConfirmation: 'a brand new passphrase',
};

describe('Feature: a partner changes their password from the PWA', () => {
    let gateway: FakeAuthenticationGateway;
    let useCase: ChangePasswordUseCase;

    beforeEach(() => {
        gateway = new FakeAuthenticationGateway();
        useCase = new ChangePasswordUseCase(gateway);
    });

    describe('Scenario: R8, the API accepts the new password', () => {
        it('returns the new session for the server action to set its cookie', async () => {
            await expect(useCase.execute(FORM)).resolves.toEqual(ok(A_SESSION));
        });

        it('sends the current and new passwords once, never the confirmation', async () => {
            await useCase.execute(FORM);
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
    });

    describe('Scenario: R8 and R3, the API refuses the current password', () => {
        it('returns the refusal unchanged', async () => {
            const refusal: ApiError = {
                code: ApiErrorCodeEnum.UNAUTHORIZED,
                message: 'Invalid credentials',
                backendCode:
                    AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
            };
            gateway.givenPasswordChangeRefusal(refusal);
            await expect(useCase.execute(FORM)).resolves.toEqual(fail(refusal));
        });
    });
});
