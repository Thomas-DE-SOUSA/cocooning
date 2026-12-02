import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishClaimPurchaseMarkedEvent } from '../../domain/events/wish-claim-purchase-marked.event';
import type { WishClaim } from '../../domain/models/wish-claim.aggregate';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MILLISECONDS_PER_HOUR,
    NOW,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const MARKED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: tick « Acheté » (R8)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;
    let claim: WishClaim;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
        claim = ctx.givenClaimOf(AS_B, wish);
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const mark = (purchased: boolean, context: ExecutionContext = AS_B) =>
        ctx
            .markWishClaimPurchasedUseCase()
            .execute(context, { wishId: wish.id.getValue(), purchased });

    describe('Scenario: the giver bought the gift', () => {
        it('returns the item purchased, stores it, and records one event', async () => {
            await expect(mark(true)).resolves.toMatchObject({
                wishId: wish.id.getValue(),
                wishClaimId: claim.toSnapshot().id,
                claimedByMe: true,
                purchased: true,
            });
            expect(ctx.wishClaimRepository.storedSnapshots[0]).toMatchObject({
                purchased: true,
                version: 2,
                metadata: { updatedAt: MARKED_AT.toISOString() },
            });
            const expected = {
                eventId: idOf(6),
                eventName: WishClaimPurchaseMarkedEvent.EVENT_NAME,
                aggregateId: claim.toSnapshot().id,
                context: AS_B,
                data: { purchased: true },
                occurredAt: MARKED_AT,
            };
            expect(ctx.wishClaimRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('clears the box again', async () => {
            await mark(true);
            await expect(mark(false)).resolves.toMatchObject({
                purchased: false,
            });
        });

        it('still works on a wish the author set aside, shown greyed (R10)', async () => {
            wish = ctx.givenSetAside(wish);
            await expect(mark(true)).resolves.toMatchObject({
                status: WishStatusEnum.SET_ASIDE,
                purchased: true,
            });
        });
    });

    describe('Scenario: R8, the author or another couple tries it', () => {
        it.each([
            ['the author', AS_A],
            ['another couple', AS_STRANGER],
        ])(
            'answers %s WISH_CLAIM_NOT_FOUND and changes nothing',
            async (_label, context) => {
                await expect(mark(true, context)).rejects.toMatchObject({
                    code: WishlistExceptionCodeEnum.WISH_CLAIM_NOT_FOUND,
                });
                expect(
                    ctx.wishClaimRepository.storedSnapshots[0],
                ).toMatchObject({
                    purchased: false,
                    version: 1,
                });
                expect(ctx.eventPublisher.published).toEqual([]);
            },
        );
    });
});
