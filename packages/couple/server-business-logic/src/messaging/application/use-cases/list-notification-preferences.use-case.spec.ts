import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { FlashMessageId } from '../../domain/value-objects/flash-message-id.vo';
import { MessagingTestContext } from '../../__tests__/fixtures/messaging-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_A,
} from '../../__tests__/fixtures/messaging-test.data';

const allOn = Object.values(NotificationCategoryEnum).map((category) => ({
    category,
    enabled: true,
}));

describe('Feature: a partner reads the settings of their notifications (R18)', () => {
    let ctx: MessagingTestContext;

    beforeEach(() => {
        ctx = new MessagingTestContext();
    });
    afterEach(() => FlashMessageId.resetForTests());

    const list = (context = AS_A) =>
        ctx.listNotificationPreferencesUseCase().execute(context);

    describe('Scenario: R18, everything is on at first', () => {
        it('gives the six categories in the order of « Nous », all switched on', async () => {
            expect(await list()).toEqual({ items: allOn });
        });
    });

    describe('Scenario: R18, a category switched off', () => {
        it('gives it off and the others on', async () => {
            await ctx.notificationPreferenceRepository.save(
                {
                    coupleId: COUPLE_ID,
                    partnerId: PARTNER_A,
                    category: NotificationCategoryEnum.GROCERIES,
                    enabled: false,
                },
                NOW,
            );
            expect(await list()).toEqual({
                items: allOn.map((item) =>
                    item.category === NotificationCategoryEnum.GROCERIES
                        ? { ...item, enabled: false }
                        : item,
                ),
            });
        });

        it('never shows my settings to the other partner nor to another couple', async () => {
            await ctx.notificationPreferenceRepository.save(
                {
                    coupleId: COUPLE_ID,
                    partnerId: PARTNER_A,
                    category: NotificationCategoryEnum.AGENDA,
                    enabled: false,
                },
                NOW,
            );
            expect(await list(AS_B)).toEqual({ items: allOn });
            expect(await list(AS_STRANGER)).toEqual({ items: allOn });
        });
    });
});
