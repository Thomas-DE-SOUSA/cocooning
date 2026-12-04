import {
    UNKNOWN_GIFT_IDEA_ID,
    giftIdeaNotFound,
    watchIdea,
} from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import { PARTNER_A, PARTNER_B, STRANGER } from './wishlist-test-data';

describe('Feature: read one of my gift ideas (R13)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers the author 200 with the idea', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(await wishlist.getIdea(PARTNER_A, giftIdeaId)).toEqual({
            status: 200,
            body: watchIdea(giftIdeaId),
        });
    });

    it.each([
        ['the partner', PARTNER_B, 'created'],
        ['another couple', STRANGER, 'created'],
        ['an unknown idea', PARTNER_A, UNKNOWN_GIFT_IDEA_ID],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND, the same answer',
        async (_label, reader, which) => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            const asked = which === 'created' ? giftIdeaId : which;
            expect(await wishlist.getIdea(reader, asked)).toEqual(
                giftIdeaNotFound,
            );
        },
    );

    it('answers 422 to an identifier that is not a UUID', async () => {
        const response = await wishlist.getIdea(PARTNER_A, 'not-a-uuid');
        expect(response.status).toBe(422);
    });
});
