import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { A_NOTIFICATION_PREFERENCE_LIST } from '@cocooning/couple-client-business-logic/testing';
import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import {
    type NotificationCategory,
    NotificationCategoryEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    ACCEPT,
    aMessagingGateway,
    anApiRefusal,
    JSON_BODY,
    SESSION_COOKIE,
} from './__tests__/messaging-gateway-test.context';
import { ApiNotificationPreferencesGateway } from './api-notification-preferences.gateway';

const aGateway = (token: string | null = 'session-token-1') =>
    aMessagingGateway(ApiNotificationPreferencesGateway, token);

describe('Feature: the PWA reads and switches the notification categories through the API (R18)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the six categories with the session cookie', async () => {
        fakeFetch.givenResponse(
            200,
            JSON.stringify(A_NOTIFICATION_PREFERENCE_LIST),
        );
        await expect(aGateway().listNotificationPreferences()).resolves.toEqual(
            ok(A_NOTIFICATION_PREFERENCE_LIST),
        );
        expect(fakeFetch.calls).toEqual([
            {
                url: 'http://api.test/notification-preferences',
                method: 'GET',
                headers: { ...ACCEPT, ...SESSION_COOKIE },
                body: null,
            },
        ]);
    });

    it('refuses a list outside the contract', async () => {
        fakeFetch.givenResponse(
            200,
            JSON.stringify({ items: [{ category: 'PHOTO_PROMPT' }] }),
        );
        const result = await aGateway().listNotificationPreferences();
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.INVALID_RESPONSE,
        );
    });

    it('switches a category off with PUT, a 204', async () => {
        fakeFetch.givenResponse(204, '');
        await expect(
            aGateway().setNotificationPreference(
                NotificationCategoryEnum.GROCERIES,
                false,
            ),
        ).resolves.toEqual(ok(null));
        expect(fakeFetch.calls).toEqual([
            {
                url: 'http://api.test/notification-preferences/GROCERIES',
                method: 'PUT',
                headers: { ...JSON_BODY, ...SESSION_COOKIE },
                body: JSON.stringify({ enabled: false }),
            },
        ]);
    });

    it('refuses an unknown category without calling the API', async () => {
        const result = await aGateway().setNotificationPreference(
            'PHOTO_PROMPT' as NotificationCategory,
            true,
        );
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });

    it('returns UNAUTHORIZED without a session and without calling the API', async () => {
        const result = await aGateway(null).setNotificationPreference(
            NotificationCategoryEnum.NOTES,
            true,
        );
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.UNAUTHORIZED,
        );
        expect(fakeFetch.calls).toEqual([]);
    });

    it('returns NOT_FOUND with the backend code for a couple not paired', async () => {
        const code = MessagingExceptionCodeEnum.MESSAGING_COUPLE_NOT_PAIRED;
        fakeFetch.givenResponse(404, anApiRefusal(404, code, 'Not paired'));
        await expect(
            aGateway().setNotificationPreference(
                NotificationCategoryEnum.AGENDA,
                true,
            ),
        ).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.NOT_FOUND,
                message: 'Not paired',
                backendCode: code,
            }),
        );
    });
});
