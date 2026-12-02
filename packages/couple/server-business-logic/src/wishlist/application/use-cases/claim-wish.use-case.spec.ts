import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishClaimCreatedEvent } from '../../domain/events/wish-claim-created.event';
import { WishClaim } from '../../domain/models/wish-claim.aggregate';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    MILLISECONDS_PER_HOUR,
    NOW,
    PARTNER_A,
    PARTNER_B,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const CLAIMED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: « Je m’en occupe » (R7)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const claim = (context: ExecutionContext = AS_B) => {
        ctx.advanceHours(1);
        return ctx
            .claimWishUseCase()
            .execute(context, { wishId: wish.id.getValue() });
    };

    const expectNothingClaimed = () => {
        expect(ctx.wishClaimRepository.storedSnapshots).toEqual([]);
        expect(ctx.eventPublisher.published).toEqual([]);
    };

    describe('Scenario: the partner claims an available wish of the author', () => {
        it('returns the new item of « À offrir », not purchased', async () => {
            await expect(claim()).resolves.toEqual({
                wishId: wish.id.getValue(),
                ownerId: PARTNER_A,
                isOwner: false,
                title: 'Écharpe en laine',
                priceCents: null,
                size: null,
                shoeSize: null,
                color: null,
                link: null,
                note: null,
                desireLevel: WishDesireLevelEnum.MEDIUM,
                labelId: null,
                status: WishStatusEnum.AVAILABLE,
                claimedByMe: true,
                photoId: null,
                updatedAt: NOW,
                wishClaimId: idOf(3),
                purchased: false,
            });
        });

        it('stores the claim as the giver’s, and leaves the wish untouched', async () => {
            await claim();
            expect(ctx.wishClaimRepository.storedSnapshots).toEqual([
                {
                    id: idOf(3),
                    coupleId: COUPLE_ID,
                    ownerId: PARTNER_B,
                    wishId: wish.id.getValue(),
                    purchased: false,
                    version: 1,
                    metadata: {
                        createdAt: CLAIMED_AT.toISOString(),
                        updatedAt: CLAIMED_AT.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
                metadata: { updatedAt: NOW.toISOString() },
            });
        });

        it('persists then publishes one created event, by the giver', async () => {
            await claim();
            const expected = {
                eventId: idOf(4),
                eventName: WishClaimCreatedEvent.EVENT_NAME,
                aggregateId: idOf(3),
                context: AS_B,
                data: { wishId: wish.id.getValue() },
                occurredAt: CLAIMED_AT,
            };
            expect(ctx.wishClaimRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: claims that are refused', () => {
        it('refuses one’s own wish with WISH_CLAIM_OWN_WISH', async () => {
            await expect(claim(AS_A)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_CLAIM_OWN_WISH,
            });
            expectNothingClaimed();
        });

        it('refuses one’s own wish the same way when the partner already claimed it (R7)', async () => {
            ctx.givenClaimOf(AS_B, wish);
            await expect(claim(AS_A)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_CLAIM_OWN_WISH,
            });
        });

        it('refuses a wish set aside with WISH_CLAIM_WISH_SET_ASIDE (R9)', async () => {
            wish = ctx.givenSetAside(wish);
            await expect(claim()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_CLAIM_WISH_SET_ASIDE,
            });
            expectNothingClaimed();
        });

        it('refuses a second claim of the same wish with WISH_CLAIM_ALREADY_TAKEN', async () => {
            const first = WishClaim.create({ ownerId: PARTNER_B, wish }, NOW);
            ctx.wishClaimRepository.simulateConcurrentSave(first);
            await expect(claim()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('answers not found to another couple', async () => {
            await expect(claim(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
            expectNothingClaimed();
        });
    });
});
