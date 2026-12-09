import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/groceries-test.data';

const { HOME, MINE } = GroceryListKindEnum;

describe('Feature: the two counts of the tab (decision 0077)', () => {
    let ctx: GroceriesTestContext;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
    });
    afterEach(() => GroceryAisleId.resetForTests());

    it('counts « Chez nous » and my « Chez moi », never the other’s', async () => {
        const aisle = ctx.givenAisleOf(AS_A);
        const tuna = ctx.givenProductOf(AS_A, aisle, 'Thon en boîte');
        const corn = ctx.givenProductOf(AS_A, aisle, 'Maïs');
        await ctx.givenMissing(AS_A, HOME, tuna);
        await ctx.givenMissing(AS_B, HOME, corn);
        await ctx.givenMissing(AS_A, MINE, tuna);
        await ctx.givenMissing(AS_B, MINE, tuna);
        await ctx.givenMissing(AS_B, MINE, corn);
        await expect(
            ctx.getGroceryListSummaryUseCase().execute(AS_A),
        ).resolves.toEqual([
            { kind: HOME, missingCount: 2 },
            { kind: MINE, missingCount: 1 },
        ]);
    });

    it('counts nothing of another couple', async () => {
        const aisle = ctx.givenAisleOf(AS_A);
        await ctx.givenMissing(AS_A, HOME, ctx.givenProductOf(AS_A, aisle));
        await expect(
            ctx.getGroceryListSummaryUseCase().execute(AS_STRANGER),
        ).resolves.toEqual([
            { kind: HOME, missingCount: 0 },
            { kind: MINE, missingCount: 0 },
        ]);
    });
});
