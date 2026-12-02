import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishClaimWithdrawnEvent } from '../../domain/events/wish-claim-withdrawn.event';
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

const UNCLAIMED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: « Je ne m’en occupe plus » (R7)', () => {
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

    const unclaim = (context: ExecutionContext = AS_B) =>
        ctx
            .unclaimWishUseCase()
            .execute(context, { wishId: wish.id.getValue() });

    describe('Scenario: the giver gives up the wish', () => {
        it('deletes the claim softly and records one withdrawn event', async () => {
            await unclaim();
            expect(ctx.wishClaimRepository.storedSnapshots[0]).toMatchObject({
                version: 2,
                metadata: { deletedAt: UNCLAIMED_AT.toISOString() },
            });
            const expected = {
                eventId: idOf(6),
                eventName: WishClaimWithdrawnEvent.EVENT_NAME,
                aggregateId: claim.toSnapshot().id,
                context: AS_B,
                data: null,
                occurredAt: UNCLAIMED_AT,
            };
            expect(ctx.wishClaimRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('lets the wish be claimed again', async () => {
            await unclaim();
            await expect(
                ctx
                    .claimWishUseCase()
                    .execute(AS_B, { wishId: wish.id.getValue() }),
            ).resolves.toMatchObject({ claimedByMe: true, purchased: false });
        });
    });

    describe('Scenario: R7, the author or another couple tries it', () => {
        it.each([
            ['the author', AS_A],
            ['another couple', AS_STRANGER],
        ])(
            'answers %s WISH_CLAIM_NOT_FOUND, as for no claim at all',
            async (_label, context) => {
                await expect(unclaim(context)).rejects.toMatchObject({
                    code: WishlistExceptionCodeEnum.WISH_CLAIM_NOT_FOUND,
                });
                expect(
                    ctx.wishClaimRepository.storedSnapshots[0],
                ).toMatchObject({
                    version: 1,
                    metadata: { deletedAt: null },
                });
                expect(ctx.eventPublisher.published).toEqual([]);
            },
        );
    });
});
