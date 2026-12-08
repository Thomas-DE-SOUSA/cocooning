import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/outings-test.data';

describe('Feature: « Souvenirs », the done dates (R12)', () => {
    let ctx: OutingsTestContext;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [, bar] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel, OutingLabel];
    });
    afterEach(() => OutingId.resetForTests());

    const markDone = (outingId: string, day: string) =>
        ctx.markOutingDoneUseCase().execute(AS_A, {
            outingId,
            day,
            note: null,
            visibility: OutingVisibilityEnum.SHARED,
        });

    it('gives both partners the done dates, the most recent memory first', async () => {
        const first = ctx.givenOutingOf(AS_A, bar, { name: 'Expo' });
        const second = ctx.givenOutingOf(AS_B, bar, { name: 'Bar' });
        ctx.givenOutingOf(AS_A, bar, { name: 'Pas encore' });
        await markDone(second.id.getValue(), '2026-11-01');
        await markDone(first.id.getValue(), '2026-12-01');
        const names = async (context: typeof AS_A) =>
            (await ctx.listOutingMemoriesUseCase().execute(context)).map(
                ({ name, memories }) => [name, memories.map(({ day }) => day)],
            );
        await expect(names(AS_B)).resolves.toEqual([
            ['Expo', ['2026-12-01']],
            ['Bar', ['2026-11-01']],
        ]);
        await expect(names(AS_A)).resolves.toEqual(await names(AS_B));
    });

    it('gives another couple nothing of this one', async () => {
        ctx.givenOutingOf(AS_A, bar, {}, { done: true });
        await expect(
            ctx.listOutingMemoriesUseCase().execute(AS_STRANGER),
        ).resolves.toEqual([]);
    });
});
