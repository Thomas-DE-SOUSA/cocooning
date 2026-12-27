import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    GROCERY_SUGGESTION_MAX_COUNT,
    suggestGroceryProducts,
} from './grocery-suggestions';

const product = (name: string, missing = false) => ({
    productId: `p-${name}`,
    name,
    missing,
    markedBy: null,
    markedAt: null,
});

const listOf = (
    products: ReturnType<typeof product>[],
): GroceryListResponse => ({
    kind: GroceryListKindEnum.PARTNER,
    missingCount: 0,
    aisles: [
        { aisleId: 'fresh', name: 'Produits frais', missingCount: 0, products },
    ],
});

const LIST = listOf([
    product('Crème fraîche', true),
    product('Crème dessert'),
    product('Fromage râpé'),
    product('Glaces à la crème'),
]);

const namesOf = (text: string, list = LIST) =>
    suggestGroceryProducts(list, text).suggestions.map(({ name }) => name);

describe('Feature: proposing the products of the couple while typing (R6)', () => {
    it('proposes nothing and no new product for an empty text', () => {
        expect(suggestGroceryProducts(LIST, '   ')).toEqual({
            suggestions: [],
            newProductName: null,
        });
    });

    it('finds a product without counting capitals, accents or spaces, with its aisle and its state', () => {
        expect(suggestGroceryProducts(LIST, ' RAPE ')).toEqual({
            suggestions: [
                {
                    productId: 'p-Fromage râpé',
                    name: 'Fromage râpé',
                    aisleId: 'fresh',
                    aisleName: 'Produits frais',
                    missing: false,
                },
            ],
            newProductName: 'RAPE',
        });
    });

    it('puts those we have before the missing ones, then those starting with the text', () => {
        expect(namesOf('creme')).toEqual([
            'Crème dessert',
            'Glaces à la crème',
            'Crème fraîche',
        ]);
    });

    it('puts the exact name first and offers no new product for it', () => {
        const typed = suggestGroceryProducts(LIST, 'creme  FRAICHE');
        expect(typed.suggestions.map(({ name }) => name)).toEqual([
            'Crème fraîche',
        ]);
        expect(typed.newProductName).toBeNull();
    });

    it('puts the exact name first even when it is already missing', () => {
        const tea = listOf([product('Thé glacé'), product('Thé', true)]);
        expect(namesOf('the', tea)).toEqual(['Thé', 'Thé glacé']);
    });

    it('offers a new product with the typed text when nothing has its name', () => {
        expect(suggestGroceryProducts(LIST, '  Lait   de coco ')).toEqual({
            suggestions: [],
            newProductName: 'Lait de coco',
        });
    });

    it(`proposes ${GROCERY_SUGGESTION_MAX_COUNT} products at most, by name`, () => {
        const many = listOf(
            ['J', 'I', 'H', 'G', 'F', 'E', 'D', 'C', 'B', 'A'].map((letter) =>
                product(`Thé ${letter}`),
            ),
        );
        expect(namesOf('the', many)).toEqual(
            ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((l) => `Thé ${l}`),
        );
    });
});
