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

const MARKED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: tick « Acheté » on a planned idea (R15)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const mark = (purchased: boolean, context: ExecutionContext = AS_A) =>
        ctx
            .markGiftIdeaPurchasedUseCase()
            .execute(context, { giftIdeaId: FIRST_ID, purchased });

    describe('Scenario: the author bought the gift', () => {
        beforeEach(() => {
            ctx.givenGiftIdeaOf(AS_A, {}, { planned: true, purchased: false });
            ctx.advanceHours(1);
        });

        it('returns the idea purchased and stores it at the next version', async () => {
            await expect(mark(true)).resolves.toMatchObject({
                planned: true,
                purchased: true,
                updatedAt: MARKED_AT,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                purchased: true,
                version: 2,
                metadata: { updatedAt: MARKED_AT.toISOString() },
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('clears the box again', async () => {
            await mark(true);
            await expect(mark(false)).resolves.toMatchObject({
                purchased: false,
            });
        });

        it.each([
            ['the partner', AS_B],
            ['another couple', AS_STRANGER],
        ])('answers %s GIFT_IDEA_NOT_FOUND (R16)', async (_label, context) => {
            await expect(mark(true, context)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                purchased: false,
                version: 1,
            });
        });
    });

    describe('Scenario: the idea is not planned', () => {
        it('refuses with GIFT_IDEA_STATUS_INVALID and changes nothing', async () => {
            ctx.givenGiftIdeaOf(AS_A);
            await expect(mark(true)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                purchased: false,
                version: 1,
            });
        });
    });
});
