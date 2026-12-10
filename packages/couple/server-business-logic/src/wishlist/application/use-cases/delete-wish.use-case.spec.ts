import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishWithdrawnEvent } from '../../domain/events/wish-withdrawn.event';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const DELETED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: delete a wish (R5, R12)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const remove = (context: ExecutionContext = AS_A) => {
        ctx.advanceHours(1);
        return ctx
            .deleteWishUseCase()
            .execute(context, { wishId: wish.id.getValue() });
    };

    const eventOf = (eventId: string, claimedByPartner: boolean) => ({
        eventId,
        eventName: WishWithdrawnEvent.EVENT_NAME,
        aggregateId: wish.id.getValue(),
        context: AS_A,
        data: { title: 'Écharpe en laine', claimedByPartner },
        occurredAt: DELETED_AT,
    });

    describe('Scenario: R12, nobody claimed the wish', () => {
        it('deletes it softly, and it disappears without a notice', async () => {
            await remove();
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                version: 2,
                metadata: { deletedAt: DELETED_AT.toISOString() },
            });
            const expected = eventOf(idOf(3), false);
            expect(ctx.wishRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            await expect(
                ctx.listMyWishesUseCase().execute(AS_A),
            ).resolves.toEqual([]);
        });
    });

    describe('Scenario: R12, the partner claimed it and has not bought it yet', () => {
        it('records that the partner must be told, and deletes the claim in the same unit of work', async () => {
            ctx.givenClaimOf(AS_B, wish);
            await remove();
            expect(ctx.eventPublisher.published).toEqual([
                eventOf(idOf(6), true),
            ]);
            expect(ctx.wishClaimRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
                metadata: {
                    updatedAt: DELETED_AT.toISOString(),
                    deletedAt: DELETED_AT.toISOString(),
                },
            });
            expect(ctx.wishClaimRepository.persistedEvents).toEqual([]);
            expect(ctx.unitOfWork.runCount).toBe(1);
            await expect(
                ctx.listMyWishClaimsUseCase().execute(AS_B),
            ).resolves.toEqual([]);
        });
    });

    describe('Scenario: R12, the partner already bought it', () => {
        it('deletes it without a notice', async () => {
            ctx.givenClaimOf(AS_B, wish, true);
            await remove();
            expect(ctx.eventPublisher.published).toEqual([
                eventOf(idOf(6), false),
            ]);
        });
    });

    describe('Scenario: the wish has a photo', () => {
        it('deletes the file of its photo once the wish is deleted', async () => {
            const { photoId } = await ctx.setWishPhotoUseCase().execute(AS_A, {
                wishId: wish.id.getValue(),
                content: JPEG_PHOTO,
            });
            await remove();
            await expect(
                ctx.fileStorage.read(`${COUPLE_ID}/wish-photos/${photoId}`),
            ).resolves.toBeNull();
        });
    });

    describe('Scenario: actions that are refused', () => {
        it('refuses the other partner with WISH_RESERVED_TO_OWNER and changes nothing', async () => {
            ctx.givenClaimOf(AS_B, wish);
            await expect(remove(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
                metadata: { deletedAt: null },
            });
            expect(
                ctx.wishClaimRepository.storedSnapshots[0]?.metadata.deletedAt,
            ).toBeNull();
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('answers not found to another couple', async () => {
            await expect(remove(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
        });
    });
});
