import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    PARTNER_B,
} from '../../__tests__/fixtures/groceries-test.data';

describe('Feature: delete an aisle (R8)', () => {
    let ctx: GroceriesTestContext;
    let aisle: GroceryAisle;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        aisle = ctx.givenAisleOf(AS_A, 'Bébé');
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const remove = (context = AS_B) =>
        ctx
            .deleteGroceryAisleUseCase()
            .execute(context, { aisleId: aisle.id.getValue() });

    it('deletes an aisle without products for good and tells every list', async () => {
        await expect(remove()).resolves.toBeUndefined();
        expect(ctx.aisleRepository.storedSnapshots).toEqual([]);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: null,
                actorId: PARTNER_B,
            },
        ]);
    });

    it('refuses an aisle that still has products, and says how many', async () => {
        ctx.givenProductOf(AS_A, aisle, 'Couches');
        ctx.givenProductOf(AS_B, aisle, 'Lait infantile');
        await expect(remove()).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_EMPTY,
            context: { productCount: 2 },
        });
        expect(ctx.aisleRepository.storedSnapshots).toHaveLength(1);
        expect(ctx.liveNotifier.changes).toEqual([]);
    });

    it('answers not found to another couple', async () => {
        await expect(remove(AS_STRANGER)).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_FOUND,
        });
        expect(ctx.aisleRepository.storedSnapshots).toHaveLength(1);
    });
});
