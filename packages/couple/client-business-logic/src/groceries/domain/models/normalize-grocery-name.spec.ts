import { normalizeGroceryName } from './normalize-grocery-name';

describe('Feature: the reduced name of a product on the phone, as the API reduces it (R6)', () => {
    it.each([
        ['Déodorant', 'deodorant'],
        ['  Crème   fraîche ', 'creme fraiche'],
        ['ŒUFS', 'œufs'],
        ['Pâtes', 'pates'],
        ["Jus d'orange", "jus d'orange"],
        ['   ', ''],
    ])('reduces %p to %p', (raw, reduced) => {
        expect(normalizeGroceryName(raw)).toBe(reduced);
    });
});
