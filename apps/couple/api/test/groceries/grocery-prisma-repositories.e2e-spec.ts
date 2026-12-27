import {
    GroceryAisle,
    GroceryAisleName,
    GroceryAisleRepository,
    GroceryList,
    GroceryMissingProductRepository,
    GroceryProduct,
    GroceryProductName,
    GroceryProductRepository,
} from '@cocooning/couple-server-business-logic/groceries';
import { GroceriesTestApp } from './groceries-test-app';
import {
    COUPLE_ID,
    NOW,
    OTHER_COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from './groceries-test-data';

describe('Feature: the Prisma adapters of the groceries (decision 0078)', () => {
    const groceries = new GroceriesTestApp();
    let aisles: GroceryAisleRepository;
    let products: GroceryProductRepository;
    let missing: GroceryMissingProductRepository;

    beforeAll(async () => {
        await groceries.start();
        aisles = groceries.nest.get(GroceryAisleRepository);
        products = groceries.nest.get(GroceryProductRepository);
        missing = groceries.nest.get(GroceryMissingProductRepository);
    });
    afterAll(() => groceries.stop());
    beforeEach(() => groceries.reset());

    const anAisle = async (name = 'Conserves') => {
        const aisle = GroceryAisle.create(
            {
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: GroceryAisleName.from(name),
                position: 0,
            },
            NOW,
        );
        await aisles.save(aisle);
        return aisle;
    };

    const aProduct = (aisle: GroceryAisle, name = 'Maïs') =>
        GroceryProduct.create(
            {
                coupleId: COUPLE_ID,
                ownerId: PARTNER_A,
                name: GroceryProductName.from(name),
                aisleId: aisle.id.getValue(),
            },
            NOW,
        );

    it('refuses a stale rename of an aisle with GROCERY_AISLE_VERSION_CONFLICT', async () => {
        const aisle = await anAisle();
        const [first, second] = await Promise.all([
            aisles.findById(COUPLE_ID, aisle.id.getValue()),
            aisles.findById(COUPLE_ID, aisle.id.getValue()),
        ]);
        first?.rename(PARTNER_A, GroceryAisleName.from('Boîtes'), NOW);
        second?.rename(PARTNER_B, GroceryAisleName.from('Bocaux'), NOW);
        await aisles.save(first as GroceryAisle);
        await expect(aisles.save(second as GroceryAisle)).rejects.toMatchObject(
            {
                code: 'GROCERY_AISLE_VERSION_CONFLICT',
            },
        );
    });

    it('R8: the RESTRICT key refuses to delete an aisle a product entered meanwhile', async () => {
        const aisle = await anAisle();
        await products.save(aProduct(aisle));
        await expect(aisles.delete(aisle)).rejects.toMatchObject({
            code: 'GROCERY_AISLE_NOT_EMPTY',
        });
    });

    it('R6: refuses a product whose aisle was deleted meanwhile, and a reduced name taken meanwhile', async () => {
        const aisle = await anAisle();
        const gone = await anAisle('Bébé');
        await aisles.delete(gone);
        await expect(products.save(aProduct(gone))).rejects.toMatchObject({
            code: 'GROCERY_AISLE_NOT_FOUND',
        });
        await products.save(aProduct(aisle, 'Maïs'));
        await expect(
            products.save(aProduct(aisle, 'MAIS')),
        ).rejects.toMatchObject({
            code: 'GROCERY_PRODUCT_NAME_TAKEN',
        });
    });

    it('R2: refuses to mark missing a product deleted meanwhile', async () => {
        const aisle = await anAisle();
        const corn = aProduct(aisle);
        await products.save(corn);
        await products.delete(corn);
        await expect(
            missing.mark(
                COUPLE_ID,
                [GroceryList.homeOf(PARTNER_A)],
                {
                    productId: corn.id.getValue(),
                    markedBy: PARTNER_A,
                    markedAt: NOW,
                },
                [],
            ),
        ).rejects.toMatchObject({ code: 'GROCERY_PRODUCT_NOT_FOUND' });
    });

    it('R1, R5: gives nothing to another couple, and the home of one partner to its list alone', async () => {
        const aisle = await anAisle();
        const corn = aProduct(aisle);
        await products.save(corn);
        await missing.mark(
            COUPLE_ID,
            [GroceryList.homeOf(PARTNER_A)],
            {
                productId: corn.id.getValue(),
                markedBy: PARTNER_A,
                markedAt: NOW,
            },
            [],
        );
        await expect(
            aisles.findById(OTHER_COUPLE_ID, aisle.id.getValue()),
        ).resolves.toBeNull();
        await expect(products.findAll(OTHER_COUPLE_ID)).resolves.toEqual([]);
        await expect(
            missing.findByList(COUPLE_ID, GroceryList.homeOf(PARTNER_B)),
        ).resolves.toEqual([]);
        await expect(
            missing.findByList(OTHER_COUPLE_ID, GroceryList.homeOf(PARTNER_A)),
        ).resolves.toEqual([]);
        await expect(
            missing.countMissing(
                COUPLE_ID,
                GroceryList.homeOf(PARTNER_B),
                GroceryList.homeOf(PARTNER_A),
            ),
        ).resolves.toEqual({ mine: 0, partner: 1 });
        await expect(
            missing.countMissing(
                COUPLE_ID,
                GroceryList.homeOf(PARTNER_A),
                GroceryList.homeOf(PARTNER_B),
            ),
        ).resolves.toEqual({ mine: 1, partner: 0 });
    });

    it('R2, decision 0087: the database keeps one row per home and product', async () => {
        const aisle = await anAisle();
        const corn = aProduct(aisle);
        await products.save(corn);
        const row = {
            coupleId: COUPLE_ID,
            partnerId: PARTNER_A,
            productId: corn.id.getValue(),
            markedBy: PARTNER_A,
            markedAt: NOW,
        };
        await groceries.prisma.current.groceryMissingProduct.create({
            data: row,
        });
        await expect(
            groceries.prisma.current.groceryMissingProduct.create({
                data: { ...row, markedBy: PARTNER_B },
            }),
        ).rejects.toThrow();
    });
});
