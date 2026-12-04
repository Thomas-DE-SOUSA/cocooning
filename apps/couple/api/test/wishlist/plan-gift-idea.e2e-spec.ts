import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { giftIdeaNotFound, watchIdea } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import {
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
} from './wishlist-test-data';

const PLANNED_AT = new Date(NOW.getTime() + 60_000);

const statusInvalid = refusal(
    409,
    WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
    'The gift idea is not in the status this action needs',
);

describe('Feature: « Je vais l’offrir » and « Je ne vais plus l’offrir » (R15)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    describe('Scenario: the author plans an idea', () => {
        it('answers 200 with the idea planned', async () => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            wishlist.clock.setNow(PLANNED_AT);
            expect(await wishlist.planIdea(PARTNER_A, giftIdeaId)).toEqual({
                status: 200,
                body: {
                    ...watchIdea(giftIdeaId),
                    planned: true,
                    updatedAt: PLANNED_AT.toISOString(),
                },
            });
        });

        it('answers 409 GIFT_IDEA_STATUS_INVALID when it is planned already', async () => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            await wishlist.planIdea(PARTNER_A, giftIdeaId);
            expect(await wishlist.planIdea(PARTNER_A, giftIdeaId)).toEqual(
                statusInvalid,
            );
        });
    });

    describe('Scenario: the author takes a planned idea back', () => {
        it('answers 204 and the idea is plain again, « Acheté » cleared', async () => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            await wishlist.planIdea(PARTNER_A, giftIdeaId);
            await wishlist.markIdeaPurchased(PARTNER_A, giftIdeaId, true);
            expect(await wishlist.unplanIdea(PARTNER_A, giftIdeaId)).toEqual({
                status: 204,
                body: null,
            });
            expect(
                (await wishlist.getIdea(PARTNER_A, giftIdeaId)).body,
            ).toMatchObject({ planned: false, purchased: false });
        });

        it('answers 409 GIFT_IDEA_STATUS_INVALID when it is not planned', async () => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(await wishlist.unplanIdea(PARTNER_A, giftIdeaId)).toEqual(
                statusInvalid,
            );
        });
    });

    it.each([
        ['the partner', PARTNER_B],
        ['another couple', STRANGER],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND on both routes (R16)',
        async (_label, other) => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(await wishlist.planIdea(other, giftIdeaId)).toEqual(
                giftIdeaNotFound,
            );
            await wishlist.planIdea(PARTNER_A, giftIdeaId);
            expect(await wishlist.unplanIdea(other, giftIdeaId)).toEqual(
                giftIdeaNotFound,
            );
        },
    );
});
