import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishSetAsideEvent } from '../../domain/events/wish-set-aside.event';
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

const SET_ASIDE_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: set a wish aside (R9, R10)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const setAside = (context: ExecutionContext = AS_A) => {
        ctx.advanceHours(1);
        return ctx
            .setWishAsideUseCase()
            .execute(context, { wishId: wish.id.getValue() });
    };

    const eventOf = (eventId: string, claimedByPartner: boolean) => ({
        eventId,
        eventName: WishSetAsideEvent.EVENT_NAME,
        aggregateId: wish.id.getValue(),
        context: AS_A,
        data: { title: 'Écharpe en laine', claimedByPartner },
        occurredAt: SET_ASIDE_AT,
    });

    describe('Scenario: R9, nobody claimed the wish', () => {
        it('greys it, at the next version, and records that nobody needs telling', async () => {
            await expect(setAside()).resolves.toMatchObject({
                status: WishStatusEnum.SET_ASIDE,
                claimedByMe: false,
                updatedAt: SET_ASIDE_AT,
            });
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                status: WishStatusEnum.SET_ASIDE,
                version: 2,
            });
            const expected = eventOf(idOf(3), false);
            expect(ctx.wishRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: R10, the partner had claimed it', () => {
        it('records that the partner must be told, and keeps the claim', async () => {
            ctx.givenClaimOf(AS_B, wish);
            await setAside();
            expect(ctx.eventPublisher.published).toEqual([
                eventOf(idOf(6), true),
            ]);
            expect(ctx.wishClaimRepository.storedSnapshots).toHaveLength(1);
            expect(
                ctx.wishClaimRepository.storedSnapshots[0]?.metadata.deletedAt,
            ).toBeNull();
        });

        it('answers the author exactly as if nobody had claimed it (R7)', async () => {
            const unclaimed = ctx.givenWishOf(AS_A);
            ctx.givenClaimOf(AS_B, wish);
            const claimedView = await setAside();
            const unclaimedView = await ctx
                .setWishAsideUseCase()
                .execute(AS_A, { wishId: unclaimed.id.getValue() });
            expect({ ...claimedView, wishId: null }).toEqual({
                ...unclaimedView,
                wishId: null,
            });
        });
    });

    describe('Scenario: actions that are refused', () => {
        it('refuses the other partner with WISH_RESERVED_TO_OWNER', async () => {
            await expect(setAside(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('refuses a wish already set aside with WISH_STATUS_INVALID', async () => {
            wish = ctx.givenSetAsideWishOf(AS_A);
            await expect(setAside()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_STATUS_INVALID,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('answers not found to another couple', async () => {
            await expect(setAside(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
        });
    });
});
