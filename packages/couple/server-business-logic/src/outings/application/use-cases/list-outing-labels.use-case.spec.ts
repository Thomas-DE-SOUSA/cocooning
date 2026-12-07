import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    NOW,
    idOf,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: the date labels of the couple (R7)', () => {
    let ctx: OutingsTestContext;

    beforeEach(() => {
        ctx = new OutingsTestContext();
    });
    afterEach(() => OutingId.resetForTests());

    it('gives both partners the live labels of the couple, in creation order', async () => {
        ctx.givenStarterLabelsOf(AS_A);
        ctx.advanceHours(1);
        const cinema = ctx.givenLabelOf(AS_B);
        ctx.givenLabelOf(AS_STRANGER, 'Autre couple');
        await ctx
            .deleteOutingLabelUseCase()
            .execute(AS_A, { outingLabelId: idOf(9) });
        const labels = await ctx.listOutingLabelsUseCase().execute(AS_B);
        expect(labels.map(({ name, kind }) => [name, kind])).toEqual([
            ['Restaurant', 'RESTAURANT'],
            ['Bar', 'CUSTOM'],
            ['Expo', 'CUSTOM'],
            ['Voyage', 'CUSTOM'],
            ['Ciné', 'CUSTOM'],
        ]);
        expect(labels[0]).toEqual({
            outingLabelId: idOf(1),
            name: 'Restaurant',
            color: 'ROSE',
            kind: 'RESTAURANT',
            updatedAt: NOW,
        });
        expect(labels[4]?.outingLabelId).toBe(cinema.id.getValue());
    });
});
