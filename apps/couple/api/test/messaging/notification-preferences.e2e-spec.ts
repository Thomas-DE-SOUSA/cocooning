import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { PushNotificationKindEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    ApiRouterEnum,
    WebRouterEnum,
} from '@cocooning/couple-shared-kernel/routers';
import { MessagingTestApp } from './messaging-test-app';
import {
    ALONE,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    refusal,
    STRANGER,
} from './messaging-test-data';
import { PHONE_OF_A, PHONE_OF_B } from './push-test-data';

const CATEGORIES = [
    'MESSAGES',
    'AGENDA',
    'WISHLIST',
    'OUTINGS',
    'GROCERIES',
    'NOTES',
] as const;
const settings = (off: ReadonlyArray<string> = []) => ({
    status: 200,
    body: {
        items: CATEGORIES.map((category) => ({
            category,
            enabled: !off.includes(category),
        })),
    },
});
const NO_CONTENT = { status: 204, body: null };

describe('Feature: each partner switches the categories of their notifications (R18)', () => {
    const messaging = new MessagingTestApp();

    beforeAll(() => messaging.start());
    afterAll(() => messaging.stop());
    beforeEach(() => messaging.reset());

    const rows = () =>
        messaging.prisma.includingDeleted.notificationPreference.findMany({
            orderBy: [{ userId: 'asc' }, { category: 'asc' }],
        });

    describe('Scenario: R18, everything is on at first', () => {
        it('gives the six categories switched on, without any row', async () => {
            expect(await messaging.notificationPreferences(PARTNER_A)).toEqual(
                settings(),
            );
            expect(await rows()).toEqual([]);
        });
    });

    describe('Scenario: R18, I switch a category off, then on, twice', () => {
        it('keeps one row of my own, idempotent, and the other partner sees nothing of it', async () => {
            expect(
                await messaging.setNotificationPreference(
                    PARTNER_A,
                    'GROCERIES',
                    { enabled: false },
                ),
            ).toEqual(NO_CONTENT);
            expect(
                await messaging.setNotificationPreference(
                    PARTNER_A,
                    'GROCERIES',
                    { enabled: false },
                ),
            ).toEqual(NO_CONTENT);
            expect(await messaging.notificationPreferences(PARTNER_A)).toEqual(
                settings(['GROCERIES']),
            );
            expect(await messaging.notificationPreferences(PARTNER_B)).toEqual(
                settings(),
            );
            expect(await messaging.notificationPreferences(STRANGER)).toEqual(
                settings(),
            );
            await messaging.setNotificationPreference(PARTNER_A, 'GROCERIES', {
                enabled: true,
            });
            expect(await rows()).toEqual([
                {
                    coupleId: COUPLE_ID,
                    userId: PARTNER_A,
                    category: 'GROCERIES',
                    enabled: true,
                    createdAt: NOW,
                    updatedAt: NOW,
                },
            ]);
        });

        it('keeps one row when the same setting is sent twice at once', async () => {
            await Promise.all([
                messaging.setNotificationPreference(PARTNER_B, 'NOTES', {
                    enabled: false,
                }),
                messaging.setNotificationPreference(PARTNER_B, 'NOTES', {
                    enabled: false,
                }),
            ]);
            expect(await rows()).toHaveLength(1);
        });
    });

    describe('Scenario: R18, the relay drops a category switched off', () => {
        it('rings none of my phones for it, and still rings the photo prompt', async () => {
            await messaging.subscribe(PARTNER_A, PHONE_OF_A);
            await messaging.subscribe(PARTNER_B, PHONE_OF_B);
            await messaging.setNotificationPreference(PARTNER_B, 'MESSAGES', {
                enabled: false,
            });
            await messaging.sentFlashMessageId(PARTNER_A);
            await messaging.sentFlashMessageId(PARTNER_B);
            await messaging.relay();
            expect(messaging.pushSender.sent).toEqual([
                {
                    endpoint: PHONE_OF_A,
                    ownerId: PARTNER_A,
                    kind: PushNotificationKindEnum.MESSAGE_RECEIVED,
                    title: null,
                    detail: null,
                    path: WebRouterEnum.MESSAGES,
                },
            ]);
            await messaging.issuedPhotoPromptId();
            await messaging.relay();
            expect(
                messaging.pushSender.sent.map(({ endpoint }) => endpoint),
            ).toEqual([PHONE_OF_A, PHONE_OF_A, PHONE_OF_B]);
        });
    });

    describe('Scenario: an invalid setting', () => {
        it.each([
            ['an unknown category', 'PHOTO_PROMPT', { enabled: false }],
            ['a body without enabled', 'NOTES', {}],
            ['enabled as text', 'NOTES', { enabled: 'false' }],
        ])('refuses %s with 422', async (_label, category, body) => {
            const response = await messaging.setNotificationPreference(
                PARTNER_A,
                category,
                body,
            );
            expect(response.status).toBe(422);
            expect(await rows()).toEqual([]);
        });
    });

    describe('Scenario: without a session or a couple', () => {
        it('answers 401 without a session', async () => {
            expect(
                await messaging
                    .unauthenticated()
                    .get(ApiRouterEnum.NOTIFICATION_PREFERENCE_LIST),
            ).toEqual(
                refusal(
                    401,
                    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
                    'Session missing',
                ),
            );
        });

        it('answers 404 to a partner without a formed couple (R4)', async () => {
            const notPaired = refusal(
                404,
                MessagingExceptionCodeEnum.MESSAGING_COUPLE_NOT_PAIRED,
                'The messages need a formed couple',
            );
            expect(await messaging.notificationPreferences(ALONE)).toEqual(
                notPaired,
            );
            expect(
                await messaging.setNotificationPreference(ALONE, 'NOTES', {
                    enabled: false,
                }),
            ).toEqual(notPaired);
        });
    });
});
