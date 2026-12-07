import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { OutingLabel } from '../../domain/models/outing-label.aggregate';
import { OutingId } from '../../domain/value-objects/outing-id.vo';
import { OutingsTestContext } from '../../__tests__/fixtures/outings-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/outings-test.data';

const PRIVATE = { visibility: OutingVisibilityEnum.PRIVATE };

describe('Feature: the dates to do (R1)', () => {
    let ctx: OutingsTestContext;
    let bar: OutingLabel;

    beforeEach(() => {
        ctx = new OutingsTestContext();
        [, bar] = ctx.givenStarterLabelsOf(AS_A) as [OutingLabel, OutingLabel];
        ctx.givenStarterLabelsOf(AS_STRANGER);
        ctx.givenOutingOf(AS_A, bar, { name: 'Ancien' });
        ctx.advanceHours(1);
        ctx.givenOutingOf(AS_A, bar, { name: 'Secret de A' }, PRIVATE);
        ctx.givenOutingOf(AS_B, bar, { name: 'Secret de B' }, PRIVATE);
        ctx.givenOutingOf(AS_B, bar, { name: 'Fait' }, { done: true });
        ctx.advanceHours(1);
        ctx.givenOutingOf(AS_B, bar, { name: 'Récent' });
    });
    afterEach(() => OutingId.resetForTests());

    const namesFor = async (context: typeof AS_A) =>
        (await ctx.listPlannedOutingsUseCase().execute(context)).map(
            ({ name, isOwner }) => ({ name, isOwner }),
        );

    it('gives the author the shared dates and their own private ones, the newest first', async () => {
        await expect(namesFor(AS_A)).resolves.toEqual([
            { name: 'Récent', isOwner: false },
            { name: 'Secret de A', isOwner: true },
            { name: 'Ancien', isOwner: true },
        ]);
    });

    it('never gives the partner the private dates of the author, nor a done date', async () => {
        await expect(namesFor(AS_B)).resolves.toEqual([
            { name: 'Récent', isOwner: true },
            { name: 'Secret de B', isOwner: true },
            { name: 'Ancien', isOwner: false },
        ]);
    });

    it('gives another couple nothing of this one', async () => {
        await expect(namesFor(AS_STRANGER)).resolves.toEqual([]);
    });
});
