import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { FlashMessageId } from '../../domain/value-objects/flash-message-id.vo';
import { MessagingTestContext } from '../../__tests__/fixtures/messaging-test.context';
import {
    AS_A,
    AS_B,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/messaging-test.data';

const LATER = new Date(NOW.getTime() + 60_000);
const { NOTES, OUTINGS } = NotificationCategoryEnum;

describe('Feature: a partner switches a category of notification (R18)', () => {
    let ctx: MessagingTestContext;

    beforeEach(() => {
        ctx = new MessagingTestContext();
    });
    afterEach(() => FlashMessageId.resetForTests());

    const set = (
        context: ExecutionContext,
        category: (typeof NotificationCategoryEnum)[keyof typeof NotificationCategoryEnum],
        enabled: boolean,
    ) =>
        ctx
            .setNotificationPreferenceUseCase()
            .execute(context, { category, enabled });

    describe('Scenario: R18, I switch a category off', () => {
        it('stores it for my account only, at the time of the gesture', async () => {
            await set(AS_A, NOTES, false);
            expect(ctx.notificationPreferenceRepository.stored).toEqual([
                {
                    coupleId: COUPLE_ID,
                    partnerId: PARTNER_A,
                    category: NOTES,
                    enabled: false,
                    updatedAt: NOW,
                },
            ]);
        });
    });

    describe('Scenario: R18, I switch it on again, twice', () => {
        it('keeps one setting per category and partner, the latest', async () => {
            await set(AS_A, NOTES, false);
            ctx.dateTimeProvider.setNow(LATER);
            await set(AS_A, NOTES, true);
            await set(AS_A, NOTES, true);
            await set(AS_B, OUTINGS, false);
            expect(ctx.notificationPreferenceRepository.stored).toEqual([
                {
                    coupleId: COUPLE_ID,
                    partnerId: PARTNER_A,
                    category: NOTES,
                    enabled: true,
                    updatedAt: LATER,
                },
                {
                    coupleId: COUPLE_ID,
                    partnerId: PARTNER_B,
                    category: OUTINGS,
                    enabled: false,
                    updatedAt: LATER,
                },
            ]);
        });
    });
});
