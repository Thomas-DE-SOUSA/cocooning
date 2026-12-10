import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingMemoryEditedEvent } from '../../domain/events/outing-memory-edited.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import type { Outing } from '../../domain/models/outing.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    NOW,
    TODAY,
    UNKNOWN_ID,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: correct a memory (R12)', () => {
    let ctx: OutingsTestContext;
    let outing: Outing;
    let memoryId: string;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        const [, bar] = ctx.givenStarterLabelsOf(AS_A) as [
            OutingLabel,
            OutingLabel,
        ];
        outing = ctx.givenOutingOf(AS_A, bar, {}, { done: true });
        memoryId = outing.toSnapshot().memories[0]?.id ?? '';
    });
    afterEach(() => OutingId.resetForTests());

    const edit = (
        context: typeof AS_A,
        outingMemoryId = memoryId,
        day = '2026-11-30',
    ) =>
        ctx.editOutingMemoryUseCase().execute(context, {
            outingId: outing.id.getValue(),
            outingMemoryId,
            day,
            note: ' Pluie ',
        });

    it('lets the partner change the day and the word, with one event', async () => {
        await expect(edit(AS_B)).resolves.toMatchObject({
            memories: [
                { outingMemoryId: memoryId, day: '2026-11-30', note: 'Pluie' },
            ],
        });
        const expected = {
            eventId: idOf(15),
            eventName: OutingMemoryEditedEvent.EVENT_NAME,
            aggregateId: outing.id.getValue(),
            context: AS_B,
            data: {
                visibility: 'SHARED',
                title: 'Da Mimmo',
                outingMemoryId: memoryId,
            },
            occurredAt: NOW,
        };
        expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
    });

    it('keeps the memories the most recent first', async () => {
        await ctx.revisitOutingUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
        });
        await ctx.markOutingDoneUseCase().execute(AS_A, {
            outingId: outing.id.getValue(),
            day: '2026-12-01',
            note: null,
            visibility: OutingVisibilityEnum.SHARED,
        });
        const edited = await edit(AS_A, memoryId, '2026-11-01');
        expect(edited.memories.map(({ day }) => day)).toEqual([
            '2026-12-01',
            '2026-11-01',
        ]);
    });

    it.each([
        [
            'an unknown memory',
            AS_A,
            UNKNOWN_ID,
            TODAY,
            'OUTING_MEMORY_NOT_FOUND',
        ],
        [
            'a day that is not in the calendar',
            AS_A,
            null,
            '2026-13-01',
            'OUTING_MEMORY_DAY_INVALID',
        ],
        ['another couple', AS_STRANGER, null, TODAY, 'OUTING_NOT_FOUND'],
    ])('refuses %s and changes nothing', async (_l, context, id, day, code) => {
        await expect(edit(context, id ?? memoryId, day)).rejects.toMatchObject({
            code,
        });
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            version: 1,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
        expect(Object.values(OutingsExceptionCodeEnum)).toContain(code);
    });
});
