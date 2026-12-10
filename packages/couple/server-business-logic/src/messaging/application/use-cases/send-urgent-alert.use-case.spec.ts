import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { URGENT_ALERT_MIN_INTERVAL_MS } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { PushDeliveryOutcomeEnum } from '../../domain/enums/push-delivery-outcome.enum';
import { FlashMessageId } from '../../domain/value-objects/flash-message-id.vo';
import { MessagingTestContext } from '../../__tests__/fixtures/messaging-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/messaging-test.data';
import {
    PHONE_OF_A,
    PHONE_OF_B,
    PHONE_OF_STRANGER,
    TABLET_OF_B,
} from '../../__tests__/fixtures/messaging-test.push-data';

const urgentAlertTo = (endpoint: string, ownerId: string) => ({
    endpoint,
    ownerId,
    kind: 'URGENT_ALERT',
    title: null,
    detail: null,
    path: '/messages',
});
const after = (milliseconds: number): Date =>
    new Date(NOW.getTime() + milliseconds);

describe('Feature: a partner sends an urgent alert to the other (R19, R20)', () => {
    let ctx: MessagingTestContext;

    beforeEach(() => {
        ctx = new MessagingTestContext();
    });
    afterEach(() => FlashMessageId.resetForTests());

    const send = (context: ExecutionContext) =>
        ctx.sendUrgentAlertUseCase().execute(context);
    const givenPhonesOfTheCouple = () => {
        ctx.givenPushSubscriptionOf(AS_A, PHONE_OF_A);
        ctx.givenPushSubscriptionOf(AS_B, PHONE_OF_B);
        ctx.givenPushSubscriptionOf(AS_B, TABLET_OF_B);
        ctx.givenPushSubscriptionOf(AS_STRANGER, PHONE_OF_STRANGER);
    };
    const endpointsStored = () =>
        ctx.pushSubscriptionRepository.storedSnapshots.map((s) => s.endpoint);

    describe('Scenario: R19, the other partner has two phones', () => {
        it('rings both of them, never mine nor another couple, and says how many it reached', async () => {
            givenPhonesOfTheCouple();
            await expect(send(AS_A)).resolves.toEqual({ deliveredCount: 2 });
            expect(ctx.pushNotificationSender.sent).toEqual([
                urgentAlertTo(PHONE_OF_B, PARTNER_B),
                urgentAlertTo(TABLET_OF_B, PARTNER_B),
            ]);
        });
    });

    describe('Scenario: R20, the other partner switched every category off', () => {
        it('rings their phones all the same', async () => {
            givenPhonesOfTheCouple();
            await Promise.all(
                Object.values(NotificationCategoryEnum).map((category) =>
                    ctx.notificationPreferenceRepository.save(
                        {
                            coupleId: COUPLE_ID,
                            partnerId: PARTNER_B,
                            category,
                            enabled: false,
                        },
                        NOW,
                    ),
                ),
            );
            await expect(send(AS_A)).resolves.toEqual({ deliveredCount: 2 });
        });
    });

    describe('Scenario: R11, a phone of the other is gone and another fails', () => {
        it('counts only the phone reached and forgets the gone one', async () => {
            givenPhonesOfTheCouple();
            ctx.pushNotificationSender.willAnswer(
                TABLET_OF_B,
                PushDeliveryOutcomeEnum.GONE,
            );
            ctx.pushNotificationSender.willAnswer(
                PHONE_OF_B,
                PushDeliveryOutcomeEnum.FAILED,
            );
            await expect(send(AS_A)).resolves.toEqual({ deliveredCount: 0 });
            expect(endpointsStored()).toEqual([
                PHONE_OF_A,
                PHONE_OF_B,
                PHONE_OF_STRANGER,
            ]);
        });
    });

    describe('Scenario: R19, no phone of the other is subscribed', () => {
        it('sends nothing and says it reached no phone', async () => {
            ctx.givenPushSubscriptionOf(AS_A, PHONE_OF_A);
            await expect(send(AS_A)).resolves.toEqual({ deliveredCount: 0 });
            expect(ctx.pushNotificationSender.sent).toEqual([]);
        });
    });

    describe('Scenario: R20, a second alert of the same partner', () => {
        it('is refused one millisecond before ten seconds, with the second left, and sends nothing', async () => {
            givenPhonesOfTheCouple();
            await send(AS_A);
            ctx.dateTimeProvider.setNow(
                after(URGENT_ALERT_MIN_INTERVAL_MS - 1),
            );
            await expect(send(AS_A)).rejects.toMatchObject({
                code: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
                context: { secondsLeft: 1 },
            });
            expect(ctx.pushNotificationSender.sent).toHaveLength(2);
        });

        it('is refused at once with the ten seconds left', async () => {
            await send(AS_A);
            await expect(send(AS_A)).rejects.toMatchObject({
                code: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
                context: { secondsLeft: 10 },
            });
        });

        it('leaves exactly ten seconds after the first, and waits ten seconds from then', async () => {
            givenPhonesOfTheCouple();
            await send(AS_A);
            ctx.dateTimeProvider.setNow(after(URGENT_ALERT_MIN_INTERVAL_MS));
            await expect(send(AS_A)).resolves.toEqual({ deliveredCount: 2 });
            ctx.dateTimeProvider.setNow(
                after(2 * URGENT_ALERT_MIN_INTERVAL_MS - 1),
            );
            await expect(send(AS_A)).rejects.toMatchObject({
                code: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
            });
        });
    });

    describe('Scenario: R20, each partner and each couple waits on its own', () => {
        it('lets the other partner and another couple alert right after me', async () => {
            givenPhonesOfTheCouple();
            await send(AS_A);
            await expect(send(AS_B)).resolves.toEqual({ deliveredCount: 1 });
            await expect(send(AS_STRANGER)).resolves.toEqual({
                deliveredCount: 0,
            });
            expect(ctx.pushNotificationSender.sent).toEqual([
                urgentAlertTo(PHONE_OF_B, PARTNER_B),
                urgentAlertTo(TABLET_OF_B, PARTNER_B),
                urgentAlertTo(PHONE_OF_A, PARTNER_A),
            ]);
        });
    });
});
