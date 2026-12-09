import { GroceriesTestApp } from './groceries-test-app';
import {
    HOME,
    MINE,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    UNKNOWN_ID,
    listOf,
    missingNamesOf,
    productOf,
    refusal,
} from './groceries-test-data';

describe('Feature: the products of the couple (R5 to R7)', () => {
    const groceries = new GroceriesTestApp();
    let hygiene: string;
    let fresh: string;

    beforeAll(() => groceries.start());
    afterAll(() => groceries.stop());
    beforeEach(async () => {
        await groceries.reset();
        hygiene = await groceries.aisleId(PARTNER_A, 'Hygiène');
        fresh = await groceries.aisleId(PARTNER_A, 'Produits frais');
    });

    it('R6: answers 201 with the product, missing right away in the list where it was typed', async () => {
        const response = await groceries.createProduct(PARTNER_B, {
            name: ' Déodorant ',
            aisleId: hygiene,
            missingIn: HOME,
        });
        expect(response).toEqual({
            status: 201,
            body: {
                productId: productOf(response).productId,
                name: 'Déodorant',
                aisleId: hygiene,
                updatedAt: NOW.toISOString(),
            },
        });
        expect(missingNamesOf(await groceries.list(PARTNER_A, HOME))).toEqual([
            'Déodorant',
        ]);
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual(
            [],
        );
    });

    it('R6: refuses with 409 a name the couple has, capitals and accents aside, and names the product', async () => {
        const deo = await groceries.productId(PARTNER_A, {
            name: 'Déodorant',
            aisleId: hygiene,
            missingIn: null,
        });
        await expect(
            groceries.createProduct(PARTNER_B, {
                name: 'DEODORANT',
                aisleId: fresh,
                missingIn: HOME,
            }),
        ).resolves.toEqual(
            refusal(
                409,
                'GROCERY_PRODUCT_NAME_TAKEN',
                'The couple already has a product with this name',
                { productId: deo },
            ),
        );
    });

    it('R6: refuses with 404 an aisle of another couple, and with 422 a name too long', async () => {
        const theirs = await groceries.aisleId(STRANGER, 'Ailleurs');
        await expect(
            groceries.createProduct(PARTNER_A, {
                name: 'Lait',
                aisleId: theirs,
                missingIn: null,
            }),
        ).resolves.toEqual(
            refusal(404, 'GROCERY_AISLE_NOT_FOUND', 'Grocery aisle not found'),
        );
        await expect(
            groceries.createProduct(PARTNER_A, {
                name: 'a'.repeat(41),
                aisleId: fresh,
                missingIn: null,
            }),
        ).resolves.toMatchObject({ status: 422 });
    });

    it('R7: renames and moves a product with 200, keeping it missing', async () => {
        const milk = await groceries.productId(PARTNER_A, {
            name: 'Lait',
            aisleId: hygiene,
            missingIn: HOME,
        });
        await expect(
            groceries.editProduct(PARTNER_B, milk, {
                name: 'Lait demi-écrémé',
                aisleId: fresh,
            }),
        ).resolves.toEqual({
            status: 200,
            body: {
                productId: milk,
                name: 'Lait demi-écrémé',
                aisleId: fresh,
                updatedAt: NOW.toISOString(),
            },
        });
        const list = listOf(await groceries.list(PARTNER_A, HOME));
        expect(list.aisles.map(({ products }) => products.length)).toEqual([
            0, 1,
        ]);
        expect(list.missingCount).toBe(1);
    });

    it('R7: deletes a product with 204 and takes it out of the three lists', async () => {
        const deo = await groceries.productId(PARTNER_A, {
            name: 'Déodorant',
            aisleId: hygiene,
            missingIn: HOME,
        });
        await groceries.mark(PARTNER_A, MINE, deo);
        await groceries.mark(PARTNER_B, MINE, deo);
        await expect(groceries.deleteProduct(PARTNER_B, deo)).resolves.toEqual({
            status: 204,
            body: null,
        });
        await expect(
            groceries.prisma.current.groceryMissingProduct.count(),
        ).resolves.toBe(0);
        expect(listOf(await groceries.list(PARTNER_A, HOME)).aisles[0]).toEqual(
            expect.objectContaining({ products: [] }),
        );
    });

    it('answers 404 to the product of another couple or an unknown one', async () => {
        const deo = await groceries.productId(PARTNER_A, {
            name: 'Déodorant',
            aisleId: hygiene,
            missingIn: null,
        });
        const notFound = refusal(
            404,
            'GROCERY_PRODUCT_NOT_FOUND',
            'Grocery product not found',
        );
        await expect(
            groceries.editProduct(STRANGER, deo, {
                name: 'X',
                aisleId: hygiene,
            }),
        ).resolves.toEqual(notFound);
        await expect(groceries.deleteProduct(STRANGER, deo)).resolves.toEqual(
            notFound,
        );
        await expect(
            groceries.deleteProduct(PARTNER_A, UNKNOWN_ID),
        ).resolves.toEqual(notFound);
    });
});
