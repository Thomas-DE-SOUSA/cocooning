import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/groceries-test.data';

const { MINE, PARTNER } = GroceryListKindEnum;

describe('Feature: the two counts of the tab (decisions 0077, 0087)', () => {
    let ctx: GroceriesTestContext;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
    });
    afterEach(() => GroceryAisleId.resetForTests());

    it('counts my home first, then the other partner’s', async () => {
        const aisle = ctx.givenAisleOf(AS_A);
        const tuna = ctx.givenProductOf(AS_A, aisle, 'Thon en boîte');
        const corn = ctx.givenProductOf(AS_A, aisle, 'Maïs');
        await ctx.givenMissing(AS_A, MINE, tuna);
        await ctx.givenMissing(AS_B, MINE, tuna);
        await ctx.givenMissing(AS_A, PARTNER, corn);
        await expect(
            ctx.getGroceryListSummaryUseCase().execute(AS_A),
        ).resolves.toEqual([
            { kind: MINE, missingCount: 1 },
            { kind: PARTNER, missingCount: 2 },
        ]);
    });

    it('counts nothing of another couple', async () => {
        const aisle = ctx.givenAisleOf(AS_A);
        await ctx.givenMissing(AS_A, MINE, ctx.givenProductOf(AS_A, aisle));
        await expect(
            ctx.getGroceryListSummaryUseCase().execute(AS_STRANGER),
        ).resolves.toEqual([
            { kind: MINE, missingCount: 0 },
            { kind: PARTNER, missingCount: 0 },
        ]);
    });
});
