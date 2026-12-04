import { BOOK, giftIdeaNotFound } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import { NOW, PARTNER_A, PARTNER_B, STRANGER } from './wishlist-test-data';

const EDITED_AT = new Date(NOW.getTime() + 60_000);

describe('Feature: the author edits their gift idea (R14, R16)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with every detail replaced', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        wishlist.clock.setNow(EDITED_AT);
        expect(await wishlist.editIdea(PARTNER_A, giftIdeaId, BOOK)).toEqual({
            status: 200,
            body: {
                giftIdeaId,
                ...BOOK,
                planned: false,
                purchased: false,
                photoId: null,
                updatedAt: EDITED_AT.toISOString(),
            },
        });
    });

    it('refuses a negative price with 422', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        const response = await wishlist.editIdea(PARTNER_A, giftIdeaId, {
            ...BOOK,
            priceCents: -1,
        });
        expect(response.status).toBe(422);
    });

    it.each([
        ['the partner', PARTNER_B],
        ['another couple', STRANGER],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND and changes nothing',
        async (_label, editor) => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(await wishlist.editIdea(editor, giftIdeaId, BOOK)).toEqual(
                giftIdeaNotFound,
            );
            expect(
                (await wishlist.getIdea(PARTNER_A, giftIdeaId)).body,
            ).toMatchObject({ title: 'Montre' });
        },
    );
});
