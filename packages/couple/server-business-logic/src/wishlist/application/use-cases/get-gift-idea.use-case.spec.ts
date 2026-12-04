import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    FIRST_ID,
    NOW,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: read one of my gift ideas (R13)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        ctx.givenGiftIdeaOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    it('returns the author their idea', async () => {
        await expect(
            ctx.getGiftIdeaUseCase().execute(AS_A, { giftIdeaId: FIRST_ID }),
        ).resolves.toEqual({
            giftIdeaId: FIRST_ID,
            title: 'Écharpe en cachemire',
            priceCents: null,
            size: null,
            shoeSize: null,
            color: null,
            link: null,
            note: null,
            desireLevel: WishDesireLevelEnum.MEDIUM,
            planned: false,
            purchased: false,
            photoId: null,
            updatedAt: NOW,
        });
    });

    it.each([
        ['the partner', AS_B],
        ['another couple', AS_STRANGER],
    ])(
        'answers %s GIFT_IDEA_NOT_FOUND, as for an unknown idea',
        async (_label, context) => {
            await expect(
                ctx
                    .getGiftIdeaUseCase()
                    .execute(context, { giftIdeaId: FIRST_ID }),
            ).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
        },
    );
});
