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
    UNKNOWN_ID,
} from '../../__tests__/fixtures/groceries-test.data';

describe('Feature: put the aisles in the order of the shop (R8)', () => {
    let ctx: GroceriesTestContext;
    let fruits: GroceryAisle;
    let fresh: GroceryAisle;
    let canned: GroceryAisle;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
        fruits = ctx.givenAisleOf(AS_A, 'Fruits et légumes');
        fresh = ctx.givenAisleOf(AS_A, 'Produits frais');
        canned = ctx.givenAisleOf(AS_A, 'Conserves');
        ctx.givenAisleOf(AS_STRANGER, 'Ailleurs');
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const ids = (...aisles: GroceryAisle[]) =>
        aisles.map(({ id }) => id.getValue());

    const reorder = (aisleIds: ReadonlyArray<string>, context = AS_B) =>
        ctx.reorderGroceryAislesUseCase().execute(context, { aisleIds });

    it('places each aisle at its index, answers the new order and tells every list', async () => {
        const answered = await reorder(ids(canned, fruits, fresh));
        expect(answered.map(({ name, position }) => [name, position])).toEqual([
            ['Conserves', 0],
            ['Fruits et légumes', 1],
            ['Produits frais', 2],
        ]);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: null,
                actorId: PARTNER_B,
            },
        ]);
    });

    it.each([
        ['an aisle left out', () => ids(canned, fruits)],
        ['an aisle twice', () => ids(canned, fruits, fruits)],
        ['an unknown aisle', () => [...ids(canned, fruits), UNKNOWN_ID]],
    ])(
        'refuses an order with %s and changes nothing',
        async (_label, order) => {
            await expect(reorder(order())).rejects.toMatchObject({
                code: GroceriesExceptionCodeEnum.GROCERY_AISLE_ORDER_INVALID,
            });
            expect(
                ctx.aisleRepository.storedSnapshots.map(
                    ({ position }) => position,
                ),
            ).toEqual([0, 1, 2, 3]);
            expect(ctx.liveNotifier.changes).toEqual([]);
        },
    );

    it('refuses the aisles of another couple', async () => {
        await expect(
            reorder(ids(canned, fruits, fresh), AS_STRANGER),
        ).rejects.toMatchObject({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_ORDER_INVALID,
        });
    });
});
