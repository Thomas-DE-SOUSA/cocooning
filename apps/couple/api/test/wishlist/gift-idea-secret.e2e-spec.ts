import type { TestResponse } from '../shared/app/test-client';
import { BOOK, giftIdeaNotFound, watchIdea } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    SHOP_IMAGE,
} from './wishlist-test-data';

type Attempt = (
    wishlist: WishlistTestApp,
    giftIdeaId: string,
) => Promise<TestResponse>;

const asB = PARTNER_B;

// R13, R16: every route of an idea, played by the partner who will receive it.
const ATTEMPTS: ReadonlyArray<[string, Attempt]> = [
    ['read it', (w, id) => w.getIdea(asB, id)],
    ['edit it', (w, id) => w.editIdea(asB, id, BOOK)],
    ['delete it', (w, id) => w.deleteIdea(asB, id)],
    ['plan it', (w, id) => w.planIdea(asB, id)],
    ['unplan it', (w, id) => w.unplanIdea(asB, id)],
    ['tick « Acheté »', (w, id) => w.markIdeaPurchased(asB, id, true)],
    ['give it a photo', (w, id) => w.uploadIdeaPhoto(asB, id)],
    [
        'give it the photo of a link',
        (w, id) => w.setIdeaPhotoFromLink(asB, id, SHOP_IMAGE),
    ],
    ['remove its photo', (w, id) => w.removeIdeaPhoto(asB, id)],
    [
        'read its photo',
        async (w, id) => {
            const { status, bytes } = await w.ideaPhoto(asB, id);
            return {
                status,
                body: JSON.parse(new TextDecoder().decode(bytes)) as unknown,
            };
        },
    ],
];

describe('Feature: my gift ideas stay secret from my partner (R13, R16)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('never lists an idea of A to B', async () => {
        await wishlist.createIdea(PARTNER_A);
        expect((await wishlist.listIdeas(PARTNER_B)).body).toEqual({
            items: [],
        });
    });

    it.each(ATTEMPTS)(
        'answers B 404 GIFT_IDEA_NOT_FOUND when B tries to %s, and A’s idea stays as it was',
        async (_label, attempt) => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(await attempt(wishlist, giftIdeaId)).toEqual(
                giftIdeaNotFound,
            );
            expect(await wishlist.getIdea(PARTNER_A, giftIdeaId)).toEqual({
                status: 200,
                body: watchIdea(giftIdeaId),
            });
            const row =
                await wishlist.prisma.includingDeleted.giftIdea.findFirst({
                    where: { coupleId: COUPLE_ID, id: giftIdeaId },
                });
            expect(row).toMatchObject({ version: 1, deletedAt: null });
        },
    );
});
