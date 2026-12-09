import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceryList } from '../../domain/value-objects/grocery-list.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/groceries-test.data';

const { HOME, MINE } = GroceryListKindEnum;

describe('Feature: we have it (R2)', () => {
    let ctx: GroceriesTestContext;
    let tuna: GroceryProduct;

    beforeEach(async () => {
        ctx = new GroceriesTestContext();
        tuna = ctx.givenProductOf(AS_A, ctx.givenAisleOf(AS_A));
        await ctx.givenMissing(AS_A, HOME, tuna);
        await ctx.givenMissing(AS_A, MINE, tuna);
        await ctx.givenMissing(AS_B, MINE, tuna);
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const unmark = (kind: typeof HOME | typeof MINE, context = AS_A) =>
        ctx
            .unmarkGroceryProductMissingUseCase()
            .execute(context, { kind, productId: tuna.id.getValue() });

    it('removes the row of the list alone and tells it', async () => {
        await expect(unmark(HOME, AS_B)).resolves.toBeUndefined();
        expect(
            ctx.missingProductRepository.storedRows.map(({ list }) => list),
        ).toEqual([
            GroceryList.mineOf(PARTNER_A),
            GroceryList.mineOf(PARTNER_B),
        ]);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: GroceryList.home(),
                productId: tuna.id.getValue(),
                actorId: PARTNER_B,
            },
        ]);
    });

    it('R1: my « Chez moi » leaves the other’s untouched', async () => {
        await unmark(MINE);
        expect(
            ctx.missingProductRepository.storedRows.map(({ list }) => list),
        ).toEqual([GroceryList.home(), GroceryList.mineOf(PARTNER_B)]);
    });

    it('is idempotent: a product we have stays as it is', async () => {
        await unmark(HOME);
        await expect(unmark(HOME)).resolves.toBeUndefined();
        expect(ctx.missingProductRepository.storedRows).toHaveLength(2);
    });

    it('answers not found to another couple', async () => {
        await expect(unmark(HOME, AS_STRANGER)).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NOT_FOUND,
        });
        expect(ctx.missingProductRepository.storedRows).toHaveLength(3);
        expect(ctx.liveNotifier.changes).toEqual([]);
    });
});
