import {
    type PushDelivery,
    PushSubscription,
    PushEndpoint,
    PushSubscriptionKeys,
} from '@cocooning/couple-server-business-logic/messaging';
import { Uuid } from '@cocooning/shared-kernel/domain';
import { FakeUuidV7GeneratorProvider } from '@cocooning/shared-kernel/testing';
import { pushPayloadOf, pushTopicOf } from './push-payload-of';

const deliveryOf = (overrides: Partial<PushDelivery>): PushDelivery => ({
    subscription: PushSubscription.subscribe(
        {
            coupleId: '01936b2e-7c4a-7000-8000-0000000000f1',
            ownerId: '01936b2e-7c4a-7000-8000-00000000000b',
            endpoint: PushEndpoint.create('https://push.test/send/b'),
            keys: PushSubscriptionKeys.create({
                p256dh: `B${'p'.repeat(86)}`,
                auth: 'aaaaaaaaaaaaaaaaaaaaaa',
            }),
        },
        new Date('2026-12-10T10:00:00.000Z'),
    ),
    kind: 'MESSAGE_RECEIVED',
    title: null,
    detail: null,
    path: '/messages',
    ...overrides,
});

describe('Feature: the Web Push payload (R10, R15, R17, decision 0081)', () => {
    beforeEach(() => Uuid.configure(new FakeUuidV7GeneratorProvider()));
    afterEach(() => Uuid.resetForTests());

    it('carries the kind, the title, the detail and the path, never the phone', () => {
        const payload = pushPayloadOf(
            deliveryOf({
                kind: 'CALENDAR_EVENT_ADDED',
                title: 'Dîner chez Léa',
                detail: { day: '2026-12-12' },
                path: '/agenda?day=2026-12-12',
            }),
        );
        expect(JSON.parse(payload)).toEqual({
            kind: 'CALENDAR_EVENT_ADDED',
            title: 'Dîner chez Léa',
            detail: { day: '2026-12-12' },
            path: '/agenda?day=2026-12-12',
        });
        expect(payload).not.toContain('push.test');
    });

    it('says null for a discreet word: neither title nor detail (R10)', () => {
        expect(JSON.parse(pushPayloadOf(deliveryOf({})))).toEqual({
            kind: 'MESSAGE_RECEIVED',
            title: null,
            detail: null,
            path: '/messages',
        });
    });

    it('gives a discreet notification its kind as topic, a named one none', () => {
        expect(pushTopicOf(deliveryOf({}))).toBe('MESSAGE_RECEIVED');
        expect(pushTopicOf(deliveryOf({ title: 'Arroser' }))).toBeNull();
        expect(
            pushTopicOf(deliveryOf({ detail: { count: 2, names: ['Lait'] } })),
        ).toBeNull();
    });
});
