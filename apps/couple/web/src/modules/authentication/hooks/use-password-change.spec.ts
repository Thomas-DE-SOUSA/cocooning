import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { fail } from '@cocooning/shared-kernel/utils';
import { act, renderHook } from '@testing-library/react';
import { FakeAuthenticationCommandGateway } from '../gateways/fake/fake-authentication-command.gateway';
import { usePasswordChange } from './use-password-change';

const FORM = {
    currentPassword: 'correct horse battery',
    newPassword: 'staple battery horse',
    newPasswordConfirmation: 'staple battery horse',
};

function renderPasswordChange(gateway: FakeAuthenticationCommandGateway) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        usePasswordChange({
            gateway,
            onPasswordChanged: () => events.push('changed'),
            onPasswordChangeFailed: (error) =>
                events.push(`failed:${error.backendCode}`),
        }),
    );
    return { result, events };
}

describe('Feature: a partner changes the password (R8)', () => {
    it('sends the form once and reports the change', async () => {
        const gateway = new FakeAuthenticationCommandGateway();
        const { result, events } = renderPasswordChange(gateway);

        await act(async () => result.current.changePassword(FORM));

        expect(gateway.calls).toEqual([
            { operation: 'changePassword', form: FORM },
        ]);
        expect(events).toEqual(['changed']);
        expect(result.current.isPending).toBe(false);
    });

    it('reports a refused current password', async () => {
        const refusal: ApiError = {
            code: ApiErrorCodeEnum.UNAUTHORIZED,
            message: 'Invalid credentials',
            backendCode: 'AUTHENTICATION_CREDENTIALS_INVALID',
        };
        const gateway = new FakeAuthenticationCommandGateway();
        gateway.givenPasswordChangeOutcome(fail(refusal));
        const { result, events } = renderPasswordChange(gateway);

        await act(async () => result.current.changePassword(FORM));

        expect(events).toEqual(['failed:AUTHENTICATION_CREDENTIALS_INVALID']);
    });
});
