import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    FIRST_ID,
    MILLISECONDS_PER_HOUR,
    NOW,
} from '../../__tests__/fixtures/wishlist-test.data';

const UNPLANNED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: « Je ne vais plus l’offrir » (R15)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const unplan = (context: ExecutionContext = AS_A) =>
        ctx.unplanGiftIdeaUseCase().execute(context, { giftIdeaId: FIRST_ID });

    describe('Scenario: the author takes back a planned idea, purchased', () => {
        beforeEach(() => {
            ctx.givenGiftIdeaOf(AS_A, {}, { planned: true, purchased: true });
            ctx.advanceHours(1);
        });

        it('returns a plain idea again, « Acheté » cleared', async () => {
            await expect(unplan()).resolves.toMatchObject({
                planned: false,
                purchased: false,
                updatedAt: UNPLANNED_AT,
            });
        });

        it('stores it at the next version', async () => {
            await unplan();
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                planned: false,
                purchased: false,
                version: 2,
                metadata: { updatedAt: UNPLANNED_AT.toISOString() },
            });
        });

        it.each([
            ['the partner', AS_B],
            ['another couple', AS_STRANGER],
        ])('answers %s GIFT_IDEA_NOT_FOUND (R16)', async (_label, context) => {
            await expect(unplan(context)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
        });
    });

    describe('Scenario: the idea is not planned', () => {
        it('refuses with GIFT_IDEA_STATUS_INVALID and changes nothing', async () => {
            ctx.givenGiftIdeaOf(AS_A);
            await expect(unplan()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                planned: false,
                version: 1,
            });
        });
    });
});
