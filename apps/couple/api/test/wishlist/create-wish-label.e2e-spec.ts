import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    createTestWishLabels,
    readWishlistEvents,
} from '@cocooning/couple-e2e-shared/fixtures';
import { WishLabelCreatedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WISH_LABEL_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import { WishlistTestApp } from './wishlist-test-app';
import {
    CLOTHES,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    wishLabelOf,
} from './wishlist-test-data';

describe('Feature: a partner creates a wish label (R6)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 201 with the label, its name trimmed, and writes its outbox row', async () => {
        const response = await wishlist.createLabel(PARTNER_A, {
            name: ' Vêtements ',
            color: 'SAGE',
        });
        const { wishLabelId } = wishLabelOf(response);
        expect(response).toEqual({
            status: 201,
            body: { wishLabelId, ...CLOTHES, updatedAt: NOW.toISOString() },
        });
        expect(await readWishlistEvents(wishlist.prisma, wishLabelId)).toEqual([
            {
                eventName: WishLabelCreatedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: wishLabelId,
                userId: PARTNER_A,
                version: 1,
                published: false,
                eventData: { ownerId: PARTNER_A, color: 'SAGE' },
            },
        ]);
    });

    it('refuses one more than WISH_LABEL_MAX_COUNT with 409', async () => {
        await createTestWishLabels(
            wishlist.prisma,
            Array.from({ length: WISH_LABEL_MAX_COUNT }, (_, index) => ({
                wishLabelId: `01936b2e-7c4a-7000-8000-${String(index).padStart(12, '0')}`,
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: `Étiquette ${index}`,
                color: 'SAGE',
                createdAt: NOW,
                deletedAt: null,
            })),
        );
        expect(await wishlist.createLabel(PARTNER_A)).toEqual({
            status: 409,
            body: {
                status: 409,
                code: WishlistExceptionCodeEnum.WISH_LABEL_LIMIT_REACHED,
                message: 'The couple has as many wish labels as allowed',
                context: { max: WISH_LABEL_MAX_COUNT },
            },
        });
    });

    it('refuses a colour outside the palette with 422', async () => {
        const response = await wishlist.createLabel(PARTNER_A, {
            name: 'Sport',
            color: 'RED',
        });
        expect(response.status).toBe(422);
    });
});
