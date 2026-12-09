import { GroceryAisleId } from '../../domain/value-objects/grocery-aisle-id.vo';
import { STARTER_GROCERY_AISLES } from '../../domain/models/starter-grocery-aisles';
import { GroceriesTestContext } from '../../__tests__/fixtures/groceries-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    NOW,
    PARTNER_A,
    idOf,
} from '../../__tests__/fixtures/groceries-test.data';

const STARTER_PRODUCT_COUNT = STARTER_GROCERY_AISLES.flatMap(
    ({ products }) => products,
).length;

describe('Feature: the starter aisles and products (R9)', () => {
    let ctx: GroceriesTestContext;

    beforeEach(() => {
        ctx = new GroceriesTestContext();
    });
    afterEach(() => GroceryAisleId.resetForTests());

    const start = (context = AS_A) =>
        ctx.createStarterGroceryAislesUseCase().execute(context);

    it('creates the ten aisles in the order of the shop, then their products, all « on l’a », in one transaction', async () => {
        const aisles = await start();
        expect(aisles.map(({ name, position }) => [name, position])).toEqual(
            STARTER_GROCERY_AISLES.map(({ name }, position) => [
                name,
                position,
            ]),
        );
        expect(aisles[0]).toEqual({
            aisleId: idOf(1),
            name: 'Fruits et légumes',
            position: 0,
            updatedAt: NOW,
        });
        expect(ctx.productRepository.storedSnapshots).toHaveLength(
            STARTER_PRODUCT_COUNT,
        );
        expect(ctx.productRepository.storedSnapshots[0]).toMatchObject({
            coupleId: COUPLE_ID,
            ownerId: PARTNER_A,
            name: 'Bananes',
            aisleId: idOf(1),
        });
        expect(ctx.missingProductRepository.storedRows).toEqual([]);
        expect(ctx.unitOfWork.runCount).toBe(1);
        expect(ctx.liveNotifier.changes).toEqual([
            {
                coupleId: COUPLE_ID,
                list: null,
                productId: null,
                actorId: PARTNER_A,
            },
        ]);
    });

    it('is idempotent: a couple that has an aisle gets nothing more and nobody is told', async () => {
        ctx.givenAisleOf(AS_A, 'Bébé');
        await expect(start(AS_B)).resolves.toMatchObject([{ name: 'Bébé' }]);
        expect(ctx.productRepository.storedSnapshots).toEqual([]);
        expect(ctx.liveNotifier.changes).toEqual([]);
    });

    it('starts each couple on its own', async () => {
        await start();
        await start(AS_STRANGER);
        expect(ctx.aisleRepository.storedSnapshots).toHaveLength(
            2 * STARTER_GROCERY_AISLES.length,
        );
    });
});
