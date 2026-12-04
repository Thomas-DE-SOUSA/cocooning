import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import { PARTNER_A } from './wishlist-test-data';

describe('Feature: two changes of the same gift idea at once (decision 0067)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('keeps one « Je vais l’offrir »: the other answers 409', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        const responses = await Promise.all([
            wishlist.planIdea(PARTNER_A, giftIdeaId),
            wishlist.planIdea(PARTNER_A, giftIdeaId),
        ]);
        expect(responses.map(({ status }) => status).sort()).toEqual([
            200, 409,
        ]);
        // GIFT_IDEA_VERSION_CONFLICT if both read version 1, GIFT_IDEA_STATUS_INVALID if the loser read after the commit.
        expect([
            WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
            WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
        ]).toContain(
            (
                responses.find(({ status }) => status === 409)?.body as {
                    code: string;
                }
            ).code,
        );
        const row = await wishlist.prisma.current.giftIdea.findFirst({
            where: { id: giftIdeaId },
        });
        expect(row).toMatchObject({ planned: true, version: 2 });
    });
});
