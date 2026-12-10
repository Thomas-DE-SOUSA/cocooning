import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingMadePrivateEvent } from '../../domain/events/outing-made-private.event';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    NOW,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: make a shared date private (R2, R13)', () => {
    let ctx: OutingsTestContext;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [, bar] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel, OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    const makePrivate = (context: typeof AS_A, outingId: string) =>
        ctx.makeOutingPrivateUseCase().execute(context, { outingId });

    it('lets the author take their date back to « Mes dates », hidden from the partner', async () => {
        const outing = ctx.givenOutingOf(AS_A, bar);
        await expect(
            makePrivate(AS_A, outing.id.getValue()),
        ).resolves.toMatchObject({ visibility: 'PRIVATE', isOwner: true });
        const expected = {
            eventId: idOf(13),
            eventName: OutingMadePrivateEvent.EVENT_NAME,
            aggregateId: outing.id.getValue(),
            context: AS_A,
            data: { visibility: 'PRIVATE', title: 'Da Mimmo' },
            occurredAt: NOW,
        };
        expect(ctx.outingRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
        await expect(
            ctx.listPlannedOutingsUseCase().execute(AS_B),
        ).resolves.toEqual([]);
    });

    it.each([
        ['the partner, R2', AS_B, false, 'OUTING_RESERVED_TO_OWNER'],
        ['the author of a done date, R13', AS_A, true, 'OUTING_STATUS_INVALID'],
        ['another couple', AS_STRANGER, false, 'OUTING_NOT_FOUND'],
    ])('refuses %s and changes nothing', async (_l, context, done, code) => {
        const outing = ctx.givenOutingOf(AS_A, bar, {}, { done });
        await expect(
            makePrivate(context, outing.id.getValue()),
        ).rejects.toMatchObject({ code });
        expect(ctx.outingRepository.storedSnapshots[0]).toMatchObject({
            visibility: 'SHARED',
            version: 1,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
        expect(Object.values(OutingsExceptionCodeEnum)).toContain(code);
    });
});
