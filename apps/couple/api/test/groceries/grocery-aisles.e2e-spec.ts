import { GroceriesTestApp } from './groceries-test-app';
import {
    HOME,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aisleOf,
    listOf,
    refusal,
} from './groceries-test-data';

type AisleItems = { items: { name: string; position: number }[] };

const namesOf = (body: unknown) =>
    (body as AisleItems).items.map(({ name, position }) => [name, position]);

describe('Feature: the aisles of the couple (R8, R9)', () => {
    const groceries = new GroceriesTestApp();

    beforeAll(() => groceries.start());
    afterAll(() => groceries.stop());
    beforeEach(() => groceries.reset());

    it('R8: answers 201 with a new aisle, last in the order of the shop', async () => {
        await groceries.createAisle(PARTNER_A, 'Conserves');
        const response = await groceries.createAisle(PARTNER_B, ' Bébé ');
        expect(response).toEqual({
            status: 201,
            body: {
                aisleId: aisleOf(response).aisleId,
                name: 'Bébé',
                position: 1,
                updatedAt: NOW.toISOString(),
            },
        });
    });

    it('R8: renames an aisle with 200 and keeps its place', async () => {
        await groceries.createAisle(PARTNER_A, 'Conserves');
        const baby = await groceries.aisleId(PARTNER_A, 'Bébé');
        await expect(
            groceries.renameAisle(PARTNER_B, baby, 'Enfants'),
        ).resolves.toMatchObject({
            status: 200,
            body: { aisleId: baby, name: 'Enfants', position: 1 },
        });
    });

    it('R8: puts the aisles in the order sent, which every list follows; an incomplete order is refused with 422', async () => {
        const canned = await groceries.aisleId(PARTNER_A, 'Conserves');
        const fresh = await groceries.aisleId(PARTNER_A, 'Produits frais');
        const fruits = await groceries.aisleId(PARTNER_A, 'Fruits');
        const response = await groceries.reorderAisles(PARTNER_B, [
            fruits,
            fresh,
            canned,
        ]);
        expect(response.status).toBe(200);
        expect(namesOf(response.body)).toEqual([
            ['Fruits', 0],
            ['Produits frais', 1],
            ['Conserves', 2],
        ]);
        expect(
            listOf(await groceries.list(PARTNER_A, HOME)).aisles.map(
                ({ name }) => name,
            ),
        ).toEqual(['Fruits', 'Produits frais', 'Conserves']);
        await expect(
            groceries.reorderAisles(PARTNER_B, [fruits, fresh]),
        ).resolves.toEqual(
            refusal(
                422,
                'GROCERY_AISLE_ORDER_INVALID',
                'The order names every aisle of the couple once',
            ),
        );
    });

    it('R8: deletes an empty aisle with 204, refuses one with products with 409 and their count', async () => {
        const canned = await groceries.aisleId(PARTNER_A, 'Conserves');
        const baby = await groceries.aisleId(PARTNER_A, 'Bébé');
        await groceries.createProduct(PARTNER_A, {
            name: 'Maïs',
            aisleId: canned,
            missingIn: null,
        });
        await expect(groceries.deleteAisle(PARTNER_B, canned)).resolves.toEqual(
            refusal(
                409,
                'GROCERY_AISLE_NOT_EMPTY',
                'The grocery aisle still has products',
                { productCount: 1 },
            ),
        );
        await expect(groceries.deleteAisle(PARTNER_B, baby)).resolves.toEqual({
            status: 204,
            body: null,
        });
    });

    it('answers 404 to an aisle of another couple', async () => {
        const canned = await groceries.aisleId(PARTNER_A, 'Conserves');
        const notFound = refusal(
            404,
            'GROCERY_AISLE_NOT_FOUND',
            'Grocery aisle not found',
        );
        await expect(
            groceries.renameAisle(STRANGER, canned, 'Boîtes'),
        ).resolves.toEqual(notFound);
        await expect(groceries.deleteAisle(STRANGER, canned)).resolves.toEqual(
            notFound,
        );
    });

    it('R9: answers 200 with the ten starter aisles and their products, all « on l’a », and nothing more the second time', async () => {
        const first = await groceries.createStarterAisles(PARTNER_B);
        expect(first.status).toBe(200);
        expect(namesOf(first.body)).toEqual([
            ['Fruits et légumes', 0],
            ['Viandes et poissons', 1],
            ['Produits frais', 2],
            ['Féculents', 3],
            ['Conserves', 4],
            ['Épicerie', 5],
            ['Boissons', 6],
            ['Surgelés', 7],
            ['Hygiène', 8],
            ['Entretien', 9],
        ]);
        const list = listOf(await groceries.list(PARTNER_A, HOME));
        expect(list.aisles.flatMap(({ products }) => products)).toHaveLength(
            79,
        );
        expect(list.missingCount).toBe(0);
        await expect(groceries.createStarterAisles(PARTNER_A)).resolves.toEqual(
            first,
        );
        await expect(
            groceries.createStarterAisles(STRANGER),
        ).resolves.toMatchObject({ status: 200 });
        await expect(
            groceries.prisma.current.groceryAisle.count(),
        ).resolves.toBe(20);
    });
});
