import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestClient, TestResponse } from '../shared/app/test-client';
import { PUSH_KEYS } from './push-test-data';

// The routes of the push subscriptions, sent as a partner signed in at the clock of the test app.
export abstract class PushSubscriptionRequests {
    abstract as(userId: string): TestClient;

    subscribe(
        userId: string,
        endpoint: string,
        keys: unknown = PUSH_KEYS,
    ): Promise<TestResponse> {
        return this.as(userId).put(ApiRouterEnum.PUSH_SUBSCRIPTION_SUBSCRIBE, {
            endpoint,
            keys,
            expirationTime: null,
        });
    }

    unsubscribe(userId: string, endpoint: string): Promise<TestResponse> {
        return this.as(userId).post(
            ApiRouterEnum.PUSH_SUBSCRIPTION_UNSUBSCRIBE,
            { endpoint },
        );
    }

    // R18: the caller's own settings of the notifications.
    notificationPreferences(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.NOTIFICATION_PREFERENCE_LIST);
    }

    setNotificationPreference(
        userId: string,
        category: string,
        body: unknown,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            ApiRouterEnum.NOTIFICATION_PREFERENCE_SET.replace(
                ':category',
                category,
            ),
            body,
        );
    }

    // R19, R20: the urgent alert, without a body.
    urgentAlert(userId: string): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.URGENT_ALERT_SEND);
    }

    pushPublicKey(userId: string): Promise<TestResponse> {
        return this.as(userId).get(
            ApiRouterEnum.PUSH_SUBSCRIPTION_PUBLIC_KEY_GET,
        );
    }
}
