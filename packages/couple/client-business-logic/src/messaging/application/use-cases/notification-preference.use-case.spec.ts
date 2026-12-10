import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import {
    A_NOTIFICATION_PREFERENCE_LIST,
    FakeNotificationPreferencesGateway,
} from '../../../testing/fake-notification-preferences.gateway';
import { ListNotificationPreferencesUseCase } from './list-notification-preferences.use-case';
import { SetNotificationPreferenceUseCase } from './set-notification-preference.use-case';

const NOT_PAIRED = {
    code: ApiErrorCodeEnum.NOT_FOUND,
    message: 'Couple not paired',
    backendCode: 'MESSAGING_COUPLE_NOT_PAIRED',
};

describe('Feature: the categories of notification from the PWA (R18)', () => {
    let gateway: FakeNotificationPreferencesGateway;

    beforeEach(() => {
        gateway = new FakeNotificationPreferencesGateway();
    });

    it('reads the six categories, then switches one off', async () => {
        await expect(
            new ListNotificationPreferencesUseCase(gateway).execute(),
        ).resolves.toEqual(ok(A_NOTIFICATION_PREFERENCE_LIST));
        await expect(
            new SetNotificationPreferenceUseCase(gateway).execute(
                NotificationCategoryEnum.AGENDA,
                false,
            ),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls).toEqual([
            { operation: 'listNotificationPreferences' },
            {
                operation: 'setNotificationPreference',
                category: NotificationCategoryEnum.AGENDA,
                enabled: false,
            },
        ]);
    });

    it('returns the refusal of the API unchanged', async () => {
        gateway.givenRefusal(NOT_PAIRED);
        await expect(
            new SetNotificationPreferenceUseCase(gateway).execute(
                NotificationCategoryEnum.NOTES,
                true,
            ),
        ).resolves.toEqual(fail(NOT_PAIRED));
        await expect(
            new ListNotificationPreferencesUseCase(gateway).execute(),
        ).resolves.toEqual(fail(NOT_PAIRED));
    });
});
