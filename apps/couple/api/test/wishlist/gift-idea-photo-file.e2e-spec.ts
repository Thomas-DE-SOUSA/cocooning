import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { TestFileResponse } from '../shared/app/test-client';
import { giftIdeaNotFound, giftIdeaOf } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    PNG_PHOTO,
    STRANGER,
    refusal,
} from './wishlist-test-data';

const refusalOf = (response: TestFileResponse) => ({
    status: response.status,
    body: JSON.parse(new TextDecoder().decode(response.bytes)) as unknown,
});

const noPhoto = refusal(
    404,
    WishlistExceptionCodeEnum.GIFT_IDEA_PHOTO_NOT_FOUND,
    'The gift idea has no photo',
);

describe('Feature: read and remove the photo of my idea (R13, R14)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const photographedIdea = async (): Promise<string> => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        await wishlist.uploadIdeaPhoto(PARTNER_A, giftIdeaId, PNG_PHOTO);
        return giftIdeaId;
    };

    it('gives the author the bytes with the type read when it was stored', async () => {
        const giftIdeaId = await photographedIdea();
        expect(await wishlist.ideaPhoto(PARTNER_A, giftIdeaId)).toEqual({
            status: 200,
            contentType: 'image/png',
            bytes: PNG_PHOTO,
        });
    });

    it('answers 404 GIFT_IDEA_PHOTO_NOT_FOUND for an idea without photo', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(
            refusalOf(await wishlist.ideaPhoto(PARTNER_A, giftIdeaId)),
        ).toEqual(noPhoto);
        expect(await wishlist.removeIdeaPhoto(PARTNER_A, giftIdeaId)).toEqual(
            noPhoto,
        );
    });

    it('removes the photo with 204, then its file', async () => {
        const giftIdeaId = await photographedIdea();
        const { photoId } = giftIdeaOf(
            await wishlist.getIdea(PARTNER_A, giftIdeaId),
        );
        expect(await wishlist.removeIdeaPhoto(PARTNER_A, giftIdeaId)).toEqual({
            status: 204,
            body: null,
        });
        expect(
            giftIdeaOf(await wishlist.getIdea(PARTNER_A, giftIdeaId)).photoId,
        ).toBeNull();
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
        'answers %s 404 GIFT_IDEA_NOT_FOUND on reading and removing',
        async (_label, other) => {
            const giftIdeaId = await photographedIdea();
            expect(
                refusalOf(await wishlist.ideaPhoto(other, giftIdeaId)),
            ).toEqual(giftIdeaNotFound);
            expect(await wishlist.removeIdeaPhoto(other, giftIdeaId)).toEqual(
                giftIdeaNotFound,
            );
            expect(
                (await wishlist.ideaPhoto(PARTNER_A, giftIdeaId)).status,
            ).toBe(200);
        },
    );
});
