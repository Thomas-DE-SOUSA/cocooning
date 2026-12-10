import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingRevisitedEvent } from '../../domain/events/outing-revisited.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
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

describe('Feature: « On y retourne » (R14)', () => {
    let ctx: OutingsTestContext;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [, bar] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel, OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    const revisit = (context: typeof AS_A, outingId: string) =>
        ctx.revisitOutingUseCase().execute(context, { outingId });

    it('puts a done date back in the list, its memories kept; a new « On l’a fait » adds one', async () => {
        const outing = ctx.givenOutingOf(AS_A, bar, {}, { done: true });
        const outingId = outing.id.getValue();
        await expect(revisit(AS_B, outingId)).resolves.toMatchObject({
            status: 'PLANNED',
            memories: [{ day: TODAY }],
        });
        const expected = {
            eventId: idOf(15),
            eventName: OutingRevisitedEvent.EVENT_NAME,
            aggregateId: outingId,
            context: AS_B,
            data: { visibility: 'SHARED', title: 'Da Mimmo' },
            occurredAt: NOW,
        };
        expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
        const done = await ctx.markOutingDoneUseCase().execute(AS_A, {
            outingId,
            day: '2026-12-20',
            note: null,
            visibility: OutingVisibilityEnum.SHARED,
        });
        expect(done.memories.map(({ day }) => day)).toEqual([
            '2026-12-20',
            TODAY,
        ]);
    });

    it('R13, R14: puts a private date done back in my private list, unseen by the partner', async () => {
        const outing = ctx.givenOutingOf(
            AS_A,
            bar,
            {},
            { visibility: OutingVisibilityEnum.PRIVATE, done: true },
        );
        const outingId = outing.id.getValue();
        await expect(revisit(AS_A, outingId)).resolves.toMatchObject({
            status: 'PLANNED',
            visibility: 'PRIVATE',
        });
        await expect(revisit(AS_B, outingId)).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
        });
    });

    it.each([
        ['a planned date', AS_A, false, 'OUTING_STATUS_INVALID'],
        ['another couple', AS_STRANGER, true, 'OUTING_NOT_FOUND'],
    ])('refuses %s and changes nothing', async (_l, context, done, code) => {
        const outing = ctx.givenOutingOf(AS_A, bar, {}, { done });
        await expect(
            revisit(context, outing.id.getValue()),
        ).rejects.toMatchObject({ code });
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            version: 1,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
        expect(Object.values(OutingsExceptionCodeEnum)).toContain(code);
    });
});
