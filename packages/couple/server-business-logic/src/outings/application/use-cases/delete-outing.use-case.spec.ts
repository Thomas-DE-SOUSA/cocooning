import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingDeletedEvent } from '../../domain/events/outing-deleted.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    MILLISECONDS_PER_HOUR,
    NOW,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

const DELETED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);

describe('Feature: delete a date (R1)', () => {
    let ctx: OutingsTestContext;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [, bar] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel, OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    it('lets the other partner delete a shared date, softly, with one deleted event', async () => {
        const outing = ctx.givenOutingOf(AS_A, bar, {}, { done: true });
        ctx.advanceHours(1);
        await expect(
            ctx
                .deleteOutingUseCase()
                .execute(AS_B, { outingId: outing.id.getValue() }),
        ).resolves.toBeUndefined();
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            version: 2,
            metadata: {
                updatedAt: DELETED_AT.toISOString(),
                deletedAt: DELETED_AT.toISOString(),
            },
        });
        const expected = {
            eventId: idOf(15),
            eventName: OutingDeletedEvent.EVENT_NAME,
            aggregateId: outing.id.getValue(),
            context: AS_B,
            data: null,
            occurredAt: DELETED_AT,
        };
        expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
    });

    it.each([
        ['the partner, for a private date of the author', AS_B, true],
        ['another couple', AS_STRANGER, false],
    ])(
        'answers not found to %s and deletes nothing',
        async (_l, context, secret) => {
            const outing = ctx.givenOutingOf(
                AS_A,
                bar,
                {},
                {
                    visibility: secret
                        ? OutingVisibilityEnum.PRIVATE
                        : OutingVisibilityEnum.SHARED,
                },
            );
            await expect(
                ctx
                    .deleteOutingUseCase()
                    .execute(context, { outingId: outing.id.getValue() }),
            ).rejects.toMatchObject({
                code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            });
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
                metadata: { deletedAt: null },
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        },
    );
});
