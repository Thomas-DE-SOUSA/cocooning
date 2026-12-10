import { SetNotificationPreferenceUseCase } from '@cocooning/couple-client-business-logic/messaging';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { FakeNotificationPreferencesGateway } from '@cocooning/couple-client-business-logic/testing';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { setNotificationPreference } from './notification-preference-commands.service';

const NOT_PAIRED: ApiError = {
    code: ApiErrorCodeEnum.NOT_FOUND,
    message: 'Not paired',
    backendCode: 'MESSAGING_COUPLE_NOT_PAIRED',
};

describe('Feature: R18, the server action switches a category of notification', () => {
    let gateway: FakeNotificationPreferencesGateway;
    let useCase: SetNotificationPreferenceUseCase;

    beforeEach(() => {
        gateway = new FakeNotificationPreferencesGateway();
        useCase = new SetNotificationPreferenceUseCase(gateway);
    });

    it('sends a valid category and switch to the API', async () => {
        await expect(
            setNotificationPreference('OUTINGS', false, useCase),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            {
                operation: 'setNotificationPreference',
                category: 'OUTINGS',
                enabled: false,
            },
        ]);
    });

    it.each([
        ['an unknown category', 'PHOTO_PROMPT', true],
        ['a switch that is not a boolean', 'AGENDA', 'false'],
    ])(
        'refuses %s without calling the API',
        async (_label, category, enabled) => {
            const result = await setNotificationPreference(
                category,
                enabled,
                useCase,
            );
            expect(result.success === false && result.error.code).toBe(
                ApiErrorCodeEnum.VALIDATION_ERROR,
            );
            expect(gateway.calls).toEqual([]);
        },
    );

    it('returns the refusal of the API unchanged', async () => {
        gateway.givenRefusal(NOT_PAIRED);
        await expect(
            setNotificationPreference('NOTES', true, useCase),
        ).resolves.toEqual(fail(NOT_PAIRED));
    });
});
