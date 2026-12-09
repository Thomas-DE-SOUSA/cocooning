import { STARTER_GROCERY_AISLES } from '../models/starter-grocery-aisles';
import { normalizeGroceryName } from './normalize-grocery-name';

describe('Feature: the reduced name of a product (R6)', () => {
    it.each([
        ['Déodorant', 'deodorant'],
        ['  Crème   fraîche ', 'creme fraiche'],
        ['ŒUFS', 'œufs'],
        ['Pâtes', 'pates'],
        ["Jus d'orange", "jus d'orange"],
    ])('reduces %p to %p', (raw, reduced) => {
        expect(normalizeGroceryName(raw)).toBe(reduced);
    });

    it('gives a different reduced name to every starter product', () => {
        const names = STARTER_GROCERY_AISLES.flatMap(({ products }) =>
            products.map(normalizeGroceryName),
        );
        expect(new Set(names).size).toBe(names.length);
    });
});
