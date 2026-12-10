import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishRestoredEvent } from '../../domain/events/wish-restored.event';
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

const RESTORED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: put a wish back in one’s wishes (R11)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenSetAsideWishOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const restore = (context: ExecutionContext = AS_A) => {
        ctx.advanceHours(1);
        return ctx
            .restoreWishUseCase()
            .execute(context, { wishId: wish.id.getValue() });
    };

    const eventOf = (eventId: string, claimedByPartner: boolean) => ({
        eventId,
        eventName: WishRestoredEvent.EVENT_NAME,
        aggregateId: wish.id.getValue(),
        context: AS_A,
        data: { title: 'Écharpe en laine', claimedByPartner },
        occurredAt: RESTORED_AT,
    });

    describe('Scenario: nobody had claimed the wish', () => {
        it('makes it available again, without recreating it', async () => {
            await expect(restore()).resolves.toMatchObject({
                wishId: wish.id.getValue(),
                status: WishStatusEnum.AVAILABLE,
                updatedAt: RESTORED_AT,
            });
            expect(ctx.wishRepository.storedSnapshots).toHaveLength(1);
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                status: WishStatusEnum.AVAILABLE,
                version: 3,
            });
            const expected = eventOf(idOf(4), false);
            expect(ctx.wishRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: the partner had claimed it before it was set aside', () => {
        it('records that the partner must be told', async () => {
            const claimed = ctx.givenWishOf(AS_A);
            ctx.givenClaimOf(AS_B, claimed);
            wish = ctx.givenSetAside(claimed);
            await restore();
            expect(ctx.eventPublisher.published).toEqual([
                eventOf(idOf(10), true),
            ]);
        });
    });

    describe('Scenario: actions that are refused', () => {
        it('refuses the other partner with WISH_RESERVED_TO_OWNER', async () => {
            await expect(restore(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('refuses an available wish with WISH_STATUS_INVALID', async () => {
            wish = ctx.givenWishOf(AS_A);
            await expect(restore()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_STATUS_INVALID,
            });
        });

        it('answers not found to another couple', async () => {
            await expect(restore(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
        });
    });
});
