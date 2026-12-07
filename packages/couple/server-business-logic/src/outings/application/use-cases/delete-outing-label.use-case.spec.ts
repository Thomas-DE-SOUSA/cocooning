import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingLabelDeletedEvent } from '../../domain/events/outing-label-deleted.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    NOW,
    PARTNER_A,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

const PRIVATE = { visibility: OutingVisibilityEnum.PRIVATE };

describe('Feature: delete a date label (R8)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant, bar] = ctx.givenStarterLabelsOf(AS_A) as [
            OutingLabel,
            OutingLabel,
        ];
    });
    afterEach(() => OutingId.resetForTests());

    const remove = (label: OutingLabel, context = AS_B) =>
        ctx
            .deleteOutingLabelUseCase()
            .execute(context, { outingLabelId: label.id.getValue() });

    const expectKept = () => {
        expect(ctx.eventPublisher.published).toEqual([]);
        expect(
            ctx.outingLabelRepository.storedSnapshots.every(
                ({ metadata }) => metadata.deletedAt === null,
            ),
        ).toBe(true);
    };

    it('lets either partner delete a label no date carries, softly, with one event', async () => {
        const deleted = ctx.givenOutingOf(AS_A, bar);
        deleted.delete(PARTNER_A, NOW);
        deleted.clearDomainEvents();
        ctx.outingRepository.seed(deleted);
        await expect(remove(bar)).resolves.toBeUndefined();
        expect(ctx.outingLabelRepository.storedSnapshots[1]).toMatchObject({
            version: 2,
            metadata: { deletedAt: NOW.toISOString() },
        });
        const expected = {
            eventId: idOf(14),
            eventName: OutingLabelDeletedEvent.EVENT_NAME,
            aggregateId: bar.id.getValue(),
            context: AS_B,
            data: null,
            occurredAt: NOW,
        };
        expect(ctx.outingLabelRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
    });

    it('R8: refuses the Restaurant, carried or not', async () => {
        await expect(remove(restaurant)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_UNDELETABLE,
        });
        expectKept();
    });

    it('R8: refuses a label carried by dates, and says by how many, done ones included', async () => {
        ctx.givenOutingOf(AS_A, bar);
        ctx.givenOutingOf(AS_B, bar, {}, { done: true });
        ctx.givenOutingOf(AS_B, bar, {}, PRIVATE);
        await expect(remove(bar)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_IN_USE,
            context: { outingCount: 3 },
        });
        expectKept();
    });

    it('R1: never counts the private dates of the other partner', async () => {
        ctx.givenOutingOf(AS_A, bar);
        ctx.givenOutingOf(AS_A, bar, {}, PRIVATE);
        await expect(remove(bar)).rejects.toMatchObject({
            context: { outingCount: 1 },
        });
    });

    it('answers not found to another couple', async () => {
        await expect(remove(bar, AS_STRANGER)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_NOT_FOUND,
        });
        expectKept();
    });
});
