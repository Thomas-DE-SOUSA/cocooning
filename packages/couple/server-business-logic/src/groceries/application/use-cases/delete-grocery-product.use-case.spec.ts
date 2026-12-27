import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    PARTNER_B,
} from '../../__tests__/fixtures/groceries-test.data';

const { MINE, PARTNER } = GroceryListKindEnum;

describe('Feature: delete a product (R7)', () => {
    let ctx: GroceriesTestContext;
    let tuna: GroceryProduct;
    let corn: GroceryProduct;

    beforeEach(async () => {
        ctx = new GroceriesTestContext();
        const aisle = ctx.givenAisleOf(AS_A);
        tuna = ctx.givenProductOf(AS_A, aisle, 'Thon');
        corn = ctx.givenProductOf(AS_A, aisle, 'Maïs');
        await ctx.givenMissing(AS_A, PARTNER, tuna);
        await ctx.givenMissing(AS_A, MINE, tuna);
        await ctx.givenMissing(AS_B, MINE, tuna);
        await ctx.givenMissing(AS_B, MINE, corn);
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const remove = (context = AS_B) =>
        ctx
            .deleteGroceryProductUseCase()
            .execute(context, { productId: tuna.id.getValue() });

    it('takes it out of both lists in one transaction and tells every list', async () => {
        await expect(remove()).resolves.toBeUndefined();
        expect(
            ctx.productRepository.storedSnapshots.map(({ id }) => id),
        ).toEqual([corn.id.getValue()]);
        expect(
            ctx.missingProductRepository.storedRows.map(
                ({ productId }) => productId,
            ),
        ).toEqual([corn.id.getValue()]);
        expect(ctx.unitOfWork.runCount).toBe(1);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: tuna.id.getValue(),
                actorId: PARTNER_B,
            },
        ]);
    });

    it('answers not found to another couple and keeps everything', async () => {
        await expect(remove(AS_STRANGER)).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NOT_FOUND,
        });
        expect(ctx.productRepository.storedSnapshots).toHaveLength(2);
        expect(ctx.missingProductRepository.storedRows).toHaveLength(3);
        expect(ctx.liveNotifier.changes).toEqual([]);
    });
});
