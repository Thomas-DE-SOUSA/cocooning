import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { PushNotificationKindEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    ApiRouterEnum,
    WebRouterEnum,
} from '@cocooning/couple-shared-kernel/routers';
import { readPushSubscriptions } from '@cocooning/couple-e2e-shared/fixtures';
import { PushDeliveryOutcomeEnum } from '@cocooning/couple-server-business-logic/messaging';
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

const TABLET_OF_B = `${PHONE_OF_B}-tablet`;
const urgentAlertTo = (endpoint: string, ownerId: string) => ({
    endpoint,
    ownerId,
    kind: PushNotificationKindEnum.URGENT_ALERT,
    title: null,
    detail: null,
    path: WebRouterEnum.MESSAGES,
});

// The limiter lives in the memory of the app, across tests: each scenario alerts from a partner of its own.
describe('Feature: a partner sends an urgent alert to the other (R19, R20)', () => {
    const messaging = new MessagingTestApp();

    beforeAll(() => messaging.start());
    afterAll(() => messaging.stop());
    beforeEach(() => messaging.reset());

    describe('Scenario: R19, R20, the other partner switched everything off', () => {
        it('rings both phones of the other at once, none of mine, says how many, stores nothing', async () => {
            await messaging.subscribe(PARTNER_A, PHONE_OF_A);
            await messaging.subscribe(PARTNER_B, PHONE_OF_B);
            await messaging.subscribe(PARTNER_B, TABLET_OF_B);
            await messaging.setNotificationPreference(PARTNER_B, 'MESSAGES', {
                enabled: false,
            });
            expect(await messaging.urgentAlert(PARTNER_A)).toEqual({
                status: 200,
                body: { deliveredCount: 2 },
            });
            expect(messaging.pushSender.sent).toEqual([
                urgentAlertTo(PHONE_OF_B, PARTNER_B),
                urgentAlertTo(TABLET_OF_B, PARTNER_B),
            ]);
            expect(
                await messaging.prisma.includingDeleted.messagingEvent.count(),
            ).toBe(0);
        });
    });

    describe('Scenario: R20, a second alert within ten seconds', () => {
        it('is refused with 429 and the seconds left, then leaves ten seconds after the first', async () => {
            await messaging.subscribe(PARTNER_A, PHONE_OF_A);
            messaging.pushSender.willAnswer(
                PHONE_OF_A,
                PushDeliveryOutcomeEnum.GONE,
            );
            expect(await messaging.urgentAlert(PARTNER_B)).toEqual({
                status: 200,
                body: { deliveredCount: 0 },
            });
            expect(
                await readPushSubscriptions(messaging.prisma, COUPLE_ID),
            ).toEqual([]);
            messaging.clock.setNow(new Date(NOW.getTime() + 9_999));
            expect(await messaging.urgentAlert(PARTNER_B)).toEqual(
                refusal(
                    429,
                    MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
                    'Urgent alert sent too soon',
                    { secondsLeft: 1 },
                ),
            );
            messaging.clock.setNow(new Date(NOW.getTime() + 10_000));
            expect(await messaging.urgentAlert(PARTNER_B)).toEqual({
                status: 200,
                body: { deliveredCount: 0 },
            });
        });
    });

    describe('Scenario: R19, another couple', () => {
        it('never rings the phones of the couple of A and B', async () => {
            await messaging.subscribe(PARTNER_A, PHONE_OF_A);
            await messaging.subscribe(PARTNER_B, PHONE_OF_B);
            expect(await messaging.urgentAlert(STRANGER)).toEqual({
                status: 200,
                body: { deliveredCount: 0 },
            });
            expect(messaging.pushSender.sent).toEqual([]);
        });
    });

    describe('Scenario: without a session or a couple', () => {
        it('answers 401 without a session', async () => {
            expect(
                await messaging
                    .unauthenticated()
                    .post(ApiRouterEnum.URGENT_ALERT_SEND),
            ).toEqual(
                refusal(
                    401,
                    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
                    'Session missing',
                ),
            );
        });

        it('answers 404 to a partner without a formed couple (R4)', async () => {
            expect(await messaging.urgentAlert(ALONE)).toEqual(
                refusal(
                    404,
                    MessagingExceptionCodeEnum.MESSAGING_COUPLE_NOT_PAIRED,
                    'The messages need a formed couple',
                ),
            );
            expect(messaging.pushSender.sent).toEqual([]);
        });
    });
});
