import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { OutingLabelEditedEvent } from '../../domain/events/outing-label-edited.event';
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

const EDITED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);
const MINT = LabelColorEnum.MINT;

describe('Feature: edit a date label (R7)', () => {
    let ctx: OutingsTestContext;
    let restaurant: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [restaurant] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel];
        ctx.advanceHours(1);
    });
    afterEach(() => OutingId.resetForTests());

    const edit = (context = AS_B, name = ' Restos ') =>
        ctx.editOutingLabelUseCase().execute(context, {
            outingLabelId: restaurant.id.getValue(),
            name,
            color: MINT,
        });

    it('lets either partner rename and recolour the Restaurant, which keeps its kind', async () => {
        await expect(edit()).resolves.toEqual({
            outingLabelId: restaurant.id.getValue(),
            name: 'Restos',
            color: MINT,
            kind: 'RESTAURANT',
            updatedAt: EDITED_AT,
        });
        expect(ctx.outingLabelRepository.storedSnapshots[0]).toMatchObject({
            name: 'Restos',
            version: 2,
        });
        const expected = {
            eventId: idOf(11),
            eventName: OutingLabelEditedEvent.EVENT_NAME,
            aggregateId: restaurant.id.getValue(),
            context: AS_B,
            data: { color: MINT },
            occurredAt: EDITED_AT,
        };
        expect(ctx.outingLabelRepository.persistedEvents).toEqual([expected]);
        expect(ctx.eventPublisher.published).toEqual([expected]);
    });

    it.each([
        ['another couple', AS_STRANGER, 'Restos', 'OUTING_LABEL_NOT_FOUND'],
        ['an empty name', AS_A, ' ', 'OUTING_LABEL_NAME_INVALID'],
    ])('refuses %s and changes nothing', async (_l, context, name, code) => {
        await expect(edit(context, name)).rejects.toMatchObject({ code });
        expect(ctx.outingLabelRepository.storedSnapshots[0]).toMatchObject({
            name: 'Restaurant',
            version: 1,
        });
        expect(ctx.eventPublisher.published).toEqual([]);
        expect(Object.values(OutingsExceptionCodeEnum)).toContain(code);
    });
});
