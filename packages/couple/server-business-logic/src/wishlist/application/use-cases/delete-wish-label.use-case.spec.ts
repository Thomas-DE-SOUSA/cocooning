import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishLabelDeletedEvent } from '../../domain/events/wish-label-deleted.event';
import type { WishLabel } from '../../domain/models/wish-label.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MILLISECONDS_PER_HOUR,
    NOW,
} from '../../__tests__/fixtures/wishlist-test.data';

const DELETED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: delete a wish label (R6, R6)', () => {
    let ctx: WishlistTestContext;
    let label: WishLabel;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        label = ctx.givenLabelOf(AS_A);
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const remove = (context: ExecutionContext) =>
        ctx
            .deleteWishLabelUseCase()
            .execute(context, { wishLabelId: label.id.getValue() });

    describe('Scenario: the other partner deletes a label of the couple', () => {
        it('deletes it softly and records one event', async () => {
            await remove(AS_B);
            expect(ctx.wishLabelRepository.storedSnapshots[0]).toMatchObject({
                version: 2,
                metadata: { deletedAt: DELETED_AT.toISOString() },
            });
            const expected = {
                eventId: '00000000-0000-7000-8000-000000000003',
                eventName: WishLabelDeletedEvent.EVENT_NAME,
                aggregateId: label.id.getValue(),
                context: AS_B,
                data: null,
                occurredAt: DELETED_AT,
            };
            expect(ctx.wishLabelRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });

        it('takes it out of the list of the couple', async () => {
            await remove(AS_B);
            await expect(
                ctx.listWishLabelsUseCase().execute(AS_A),
            ).resolves.toEqual([]);
        });
    });

    describe('Scenario: R6, the wishes that carry the label', () => {
        it('keep living without it, versions untouched, in one unit of work', async () => {
            const labelId = label.id.getValue();
            const other = ctx.givenLabelOf(AS_B, 'Soirée');
            const mine = ctx.givenWishOf(AS_A, { labelId });
            const theirs = ctx.givenWishOf(AS_B, { labelId });
            const kept = ctx.givenWishOf(AS_B, {
                labelId: other.id.getValue(),
            });
            await remove(AS_A);
            const labelOf = (id: string) =>
                ctx.wishRepository.storedSnapshots.find(
                    (snapshot) => snapshot.id === id,
                );
            expect(labelOf(mine.id.getValue())).toMatchObject({
                labelId: null,
                version: 1,
            });
            expect(labelOf(theirs.id.getValue())).toMatchObject({
                labelId: null,
                version: 1,
            });
            expect(labelOf(kept.id.getValue())).toMatchObject({
                labelId: other.id.getValue(),
            });
            expect(ctx.unitOfWork.runCount).toBe(1);
            expect(ctx.wishRepository.persistedEvents).toEqual([]);
        });
    });

    describe('Scenario: R6, a label of another couple', () => {
        it('answers not found and changes nothing', async () => {
            await expect(remove(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
            });
            expect(ctx.wishLabelRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
                metadata: { deletedAt: null },
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });
});
