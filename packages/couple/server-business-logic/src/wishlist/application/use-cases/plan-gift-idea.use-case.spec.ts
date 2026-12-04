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

const PLANNED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: « Je vais l’offrir » (R15)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const plan = (context: ExecutionContext = AS_A) =>
        ctx.planGiftIdeaUseCase().execute(context, { giftIdeaId: FIRST_ID });

    describe('Scenario: the author plans a plain idea', () => {
        beforeEach(() => {
            ctx.givenGiftIdeaOf(AS_A);
            ctx.advanceHours(1);
        });

        it('returns the idea planned, not purchased yet', async () => {
            await expect(plan()).resolves.toMatchObject({
                giftIdeaId: FIRST_ID,
                planned: true,
                purchased: false,
                updatedAt: PLANNED_AT,
            });
        });

        it('stores it at the next version, without any event', async () => {
            await plan();
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                planned: true,
                version: 2,
                metadata: { updatedAt: PLANNED_AT.toISOString() },
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it.each([
            ['the partner', AS_B],
            ['another couple', AS_STRANGER],
        ])('answers %s GIFT_IDEA_NOT_FOUND (R16)', async (_label, context) => {
            await expect(plan(context)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                planned: false,
                version: 1,
            });
        });
    });

    describe('Scenario: the idea is planned already', () => {
        it('refuses with GIFT_IDEA_STATUS_INVALID and changes nothing', async () => {
            ctx.givenGiftIdeaOf(AS_A, {}, { planned: true, purchased: true });
            await expect(plan()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                planned: true,
                purchased: true,
                version: 1,
            });
        });
    });
});
