import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { BOOK, WATCH, giftIdeaOf, watchIdea } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import { ALONE, PARTNER_A, refusal } from './wishlist-test-data';

describe('Feature: a partner keeps a gift idea for the other (R13, R14)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 201 with the idea, not planned, and writes no outbox row (decision 0067)', async () => {
        const response = await wishlist.createIdea(PARTNER_A);
        const { giftIdeaId } = giftIdeaOf(response);
        expect(response).toEqual({ status: 201, body: watchIdea(giftIdeaId) });
        expect(await readWishlistEvents(wishlist.prisma, giftIdeaId)).toEqual(
            [],
        );
    });

    it('keeps no label, even when one is sent', async () => {
        const response = await wishlist.createIdea(PARTNER_A, {
            ...BOOK,
            labelId: '01936b2e-7c4a-7000-8000-0000000000a9',
        } as typeof BOOK);
        expect(response.status).toBe(201);
        expect(response.body).not.toHaveProperty('labelId');
    });

    it('refuses a link that is not on the web with 422 WISH_LINK_INVALID, as for a wish', async () => {
        const response = await wishlist.createIdea(PARTNER_A, {
            ...WATCH,
            link: 'javascript:alert(1)',
        });
        expect(response).toMatchObject({
            status: 422,
            body: { code: WishlistExceptionCodeEnum.WISH_LINK_INVALID },
        });
    });

    it('refuses an empty title with 422', async () => {
        const response = await wishlist.createIdea(PARTNER_A, {
            ...BOOK,
            title: ' ',
        });
        expect(response.status).toBe(422);
    });

    it('answers 404 WISH_COUPLE_NOT_PAIRED without a formed couple', async () => {
        expect(await wishlist.createIdea(ALONE)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED,
                'The wishlist needs a formed couple',
            ),
        );
    });

    it('answers 401 without a session', async () => {
        const response = await wishlist
            .unauthenticated()
            .post(ApiRouterEnum.GIFT_IDEA_CREATE, WATCH);
        expect(response.status).toBe(401);
    });
});
