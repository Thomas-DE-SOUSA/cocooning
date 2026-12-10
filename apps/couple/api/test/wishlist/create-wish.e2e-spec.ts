import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishCreatedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WISH_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    SCARF,
    STRANGER,
    refusal,
    sneakersOfA,
    wishOf,
} from './wishlist-test-data';

describe('Feature: a partner adds a wish (R1, R2)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 201 with the wish, available, and writes its outbox row with its title only', async () => {
        const response = await wishlist.create(PARTNER_A);
        const { wishId } = wishOf(response);
        expect(response).toEqual({ status: 201, body: sneakersOfA(wishId) });
        expect(await readWishlistEvents(wishlist.prisma, wishId)).toEqual([
            {
                eventName: WishCreatedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: wishId,
                userId: PARTNER_A,
                version: 1,
                published: false,
                eventData: { ownerId: PARTNER_A, title: 'Baskets' },
            },
        ]);
    });

    it('refuses a link that is not on the web with 422 WISH_LINK_INVALID', async () => {
        expect(
            await wishlist.create(PARTNER_A, {
                ...SCARF,
                link: 'javascript:alert(1)',
            }),
        ).toEqual({
            status: 422,
            body: {
                status: 422,
                code: WishlistExceptionCodeEnum.WISH_LINK_INVALID,
                message: 'Invalid wish link',
                context: { max: WISH_LINK_MAX_LENGTH },
            },
        });
    });

    it('refuses an empty title with 422', async () => {
        const response = await wishlist.create(PARTNER_A, {
            ...SCARF,
            title: '  ',
        });
        expect(response.status).toBe(422);
    });

    it('refuses the label of another couple with 404 WISH_LABEL_NOT_FOUND', async () => {
        const labelId = await wishlist.createdLabelId(STRANGER);
        expect(await wishlist.create(PARTNER_A, { ...SCARF, labelId })).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
                'Wish label not found',
            ),
        );
    });
});
