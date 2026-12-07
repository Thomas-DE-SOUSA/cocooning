import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingMarkedDoneEvent } from '../../domain/events/outing-marked-done.event';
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
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

// 00:30 in Paris on 2026-12-08, still the 7th in UTC.
const LATE_IN_PARIS = new Date('2026-12-07T23:30:00.000Z');

describe('Feature: « On l’a fait » (R12, R13)', () => {
    let ctx: OutingsTestContext;
    let bar: OutingLabel;
    let outing: Outing;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [, bar] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel, OutingLabel];
        outing = ctx.givenOutingOf(AS_A, bar);
    });
    afterEach(() => OutingId.resetForTests());

    const markDone = (
        context: typeof AS_A,
        day: string | null = null,
        note: string | null = null,
    ) =>
        ctx
            .markOutingDoneUseCase()
            .execute(context, { outingId: outing.id.getValue(), day, note });

    describe('Scenario: the partner marks a shared date done, without a day', () => {
        it('adds a memory of today, moves the date to « Souvenirs », with one event', async () => {
            await expect(
                markDone(AS_B, null, ' Génial '),
            ).resolves.toMatchObject({
                status: 'DONE',
                visibility: 'SHARED',
                memories: [
                    { outingMemoryId: idOf(13), day: TODAY, note: 'Génial' },
                ],
            });
            expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
                status: 'DONE',
                version: 2,
                memories: [
                    {
                        id: idOf(13),
                        day: TODAY,
                        note: 'Génial',
                        recordedAt: NOW.toISOString(),
                    },
                ],
            });
            const expected = {
                eventId: idOf(14),
                eventName: OutingMarkedDoneEvent.EVENT_NAME,
                aggregateId: outing.id.getValue(),
                context: AS_B,
                data: { outingMemoryId: idOf(13) },
                occurredAt: NOW,
            };
            expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
            expect(JSON.stringify(ctx.eventPublisher.published)).not.toContain(
                'Génial',
            );
        });

        it('takes the day in Paris, where it is already tomorrow', async () => {
            ctx.dateTimeProvider.setNow(LATE_IN_PARIS);
            await expect(markDone(AS_A)).resolves.toMatchObject({
                memories: [{ day: '2026-12-08' }],
            });
        });
    });

    it('R13: shares a private date of the author once done', async () => {
        outing = ctx.givenOutingOf(
            AS_A,
            bar,
            {},
            {
                visibility: OutingVisibilityEnum.PRIVATE,
            },
        );
        await expect(markDone(AS_A, '2026-12-01')).resolves.toMatchObject({
            visibility: 'SHARED',
            memories: [{ day: '2026-12-01', note: null }],
        });
    });

    it.each([
        ['a done date', null, null, 'OUTING_STATUS_INVALID'],
        [
            'a day that is not in the calendar',
            '2026-02-30',
            null,
            'OUTING_MEMORY_DAY_INVALID',
        ],
        [
            'a word too long',
            null,
            'a'.repeat(501),
            'OUTING_MEMORY_NOTE_INVALID',
        ],
    ])('refuses %s and changes nothing', async (label, day, note, code) => {
        if (label === 'a done date') await markDone(AS_A);
        const before = ctx.outingRepository.storedSnapshots[0];
        const published = ctx.eventPublisher.published.length;
        await expect(markDone(AS_A, day, note)).rejects.toMatchObject({ code });
        expect(ctx.outingRepository.storedSnapshots[0]).toEqual(before);
        expect(ctx.eventPublisher.published).toHaveLength(published);
    });

    it('answers not found to another couple', async () => {
        await expect(markDone(AS_STRANGER)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        });
    });
});
