import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import {
    A_MESSAGE_FEED_PAGE,
    A_NOTIFICATION_PREFERENCE_LIST,
    A_PUSH_PUBLIC_KEY,
    AN_INSTANT_PHOTO,
    AN_INSTANT_PHOTO_UPLOAD,
    AN_URGENT_ALERT_RESPONSE,
} from '@cocooning/couple-client-business-logic/testing';
import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { ok } from '@cocooning/shared-kernel/utils';
import { createMessagingModule } from './messaging.module';

describe('Feature: the web app builds the messaging use cases', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the session only when a use case runs', async () => {
        const reads: string[] = [];
        const messaging = createMessagingModule('http://api.test', 5000, () => {
            reads.push('session');
            return Promise.resolve('session-token-1');
        });
        expect(reads).toEqual([]);

        fakeFetch.givenResponse(200, JSON.stringify(A_MESSAGE_FEED_PAGE));
        await messaging.listMessageFeed.execute({ cursor: null, limit: 25 });

        expect(reads).toEqual(['session']);
    });

    it('wires each use case to the API', async () => {
        const messaging = createMessagingModule('http://api.test', 5000, () =>
            Promise.resolve('session-token-1'),
        );

        fakeFetch.givenResponse(201, JSON.stringify(AN_INSTANT_PHOTO));
        await expect(
            messaging.sendInstantPhoto.execute(AN_INSTANT_PHOTO_UPLOAD),
        ).resolves.toEqual(ok(AN_INSTANT_PHOTO));
        fakeFetch.givenResponse(200, JSON.stringify(A_PUSH_PUBLIC_KEY));
        await expect(messaging.getPushPublicKey.execute()).resolves.toEqual(
            ok(A_PUSH_PUBLIC_KEY),
        );

        fakeFetch.givenResponse(204, '');
        await expect(
            messaging.setNotificationPreference.execute(
                NotificationCategoryEnum.MESSAGES,
                false,
            ),
        ).resolves.toEqual(ok(null));
        fakeFetch.givenResponse(
            200,
            JSON.stringify(A_NOTIFICATION_PREFERENCE_LIST),
        );
        await expect(
            messaging.listNotificationPreferences.execute(),
        ).resolves.toEqual(ok(A_NOTIFICATION_PREFERENCE_LIST));
        fakeFetch.givenResponse(200, JSON.stringify(AN_URGENT_ALERT_RESPONSE));
        await expect(messaging.sendUrgentAlert.execute()).resolves.toEqual(
            ok(AN_URGENT_ALERT_RESPONSE),
        );

        expect(fakeFetch.calls.map(({ url }) => url)).toEqual([
            'http://api.test/instant-photos',
            'http://api.test/push-subscriptions/public-key',
            'http://api.test/notification-preferences/MESSAGES',
            'http://api.test/notification-preferences',
            'http://api.test/urgent-alerts',
        ]);
    });
});
