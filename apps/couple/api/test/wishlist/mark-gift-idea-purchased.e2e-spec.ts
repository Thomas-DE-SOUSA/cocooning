import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { giftIdeaNotFound } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import { PARTNER_A, PARTNER_B, STRANGER, refusal } from './wishlist-test-data';

describe('Feature: tick « Acheté » on a planned idea (R15)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const plannedIdea = async (): Promise<string> => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        await wishlist.planIdea(PARTNER_A, giftIdeaId);
        return giftIdeaId;
    };

    it('answers 200 with the box ticked, then cleared', async () => {
        const giftIdeaId = await plannedIdea();
        expect(
            await wishlist.markIdeaPurchased(PARTNER_A, giftIdeaId, true),
        ).toMatchObject({
            status: 200,
            body: { planned: true, purchased: true },
        });
        expect(
            await wishlist.markIdeaPurchased(PARTNER_A, giftIdeaId, false),
        ).toMatchObject({ status: 200, body: { purchased: false } });
    });

    it('answers 409 GIFT_IDEA_STATUS_INVALID on an idea not planned', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(
            await wishlist.markIdeaPurchased(PARTNER_A, giftIdeaId, true),
        ).toEqual(
            refusal(
                409,
                WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
                'The gift idea is not in the status this action needs',
            ),
        );
    });

    it('answers 422 to a box that is not a boolean', async () => {
        const giftIdeaId = await plannedIdea();
        const response = await wishlist
            .as(PARTNER_A)
            .patch(
                ApiRouterEnum.GIFT_IDEA_PURCHASE_MARK.replace(
                    ':giftIdeaId',
                    giftIdeaId,
                ),
                { purchased: 'yes' },
            );
        expect(response.status).toBe(422);
    });

    it.each([
        ['the partner', PARTNER_B],
        ['another couple', STRANGER],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND and changes nothing',
        async (_label, other) => {
            const giftIdeaId = await plannedIdea();
            expect(
                await wishlist.markIdeaPurchased(other, giftIdeaId, true),
            ).toEqual(giftIdeaNotFound);
            expect(
                (await wishlist.getIdea(PARTNER_A, giftIdeaId)).body,
            ).toMatchObject({ purchased: false });
        },
    );
});
