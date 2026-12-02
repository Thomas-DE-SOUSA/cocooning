import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishLabelEditedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
} from './wishlist-test-data';

const DECO = { name: 'Déco', color: 'PLUM' };

describe('Feature: a partner renames and recolours a wish label (R6)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 to the other partner and writes its outbox row', async () => {
        const wishLabelId = await wishlist.createdLabelId(PARTNER_A);
        expect(await wishlist.editLabel(PARTNER_B, wishLabelId, DECO)).toEqual({
            status: 200,
            body: { wishLabelId, ...DECO, updatedAt: NOW.toISOString() },
        });
        const events = await readWishlistEvents(wishlist.prisma, wishLabelId);
        expect(events[1]).toEqual({
            eventName: WishLabelEditedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: wishLabelId,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: { color: 'PLUM' },
        });
    });

    it('answers 404 to another couple', async () => {
        const wishLabelId = await wishlist.createdLabelId(PARTNER_A);
        expect(await wishlist.editLabel(STRANGER, wishLabelId, DECO)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
                'Wish label not found',
            ),
        );
    });
});
