import { giftIdeaNotFound } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './wishlist-test-data';

describe('Feature: the author deletes their gift idea (R16)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 204, keeps the row softly deleted and lists it no more', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(await wishlist.deleteIdea(PARTNER_A, giftIdeaId)).toEqual({
            status: 204,
            body: null,
        });
        expect((await wishlist.listIdeas(PARTNER_A)).body).toEqual({
            items: [],
        });
        expect(await wishlist.getIdea(PARTNER_A, giftIdeaId)).toEqual(
            giftIdeaNotFound,
        );
        const row = await wishlist.prisma.includingDeleted.giftIdea.findFirst({
            where: { coupleId: COUPLE_ID, id: giftIdeaId },
        });
        expect(row?.deletedAt).not.toBeNull();
    });

    it('deletes the file of its photo', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        await wishlist.uploadIdeaPhoto(PARTNER_A, giftIdeaId);
        const { photoId } = (await wishlist.getIdea(PARTNER_A, giftIdeaId))
            .body as { photoId: string };
        await wishlist.deleteIdea(PARTNER_A, giftIdeaId);
        await expect(
            wishlist.fileStorage.read(
                `${COUPLE_ID}/gift-idea-photos/${photoId}`,
            ),
        ).resolves.toBeNull();
    });

    it.each([
        ['the partner', PARTNER_B],
        ['another couple', STRANGER],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND and keeps the idea',
        async (_label, deleter) => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(await wishlist.deleteIdea(deleter, giftIdeaId)).toEqual(
                giftIdeaNotFound,
            );
            expect((await wishlist.getIdea(PARTNER_A, giftIdeaId)).status).toBe(
                200,
            );
        },
    );
});
