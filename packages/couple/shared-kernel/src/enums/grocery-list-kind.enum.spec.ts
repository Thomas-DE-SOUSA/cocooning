import { GroceryListKindEnum } from './grocery-list-kind.enum';

describe('Feature: the kind of a grocery list', () => {
    describe('Scenario: listing the values', () => {
        it('has mine and partner, each value equal to its key', () => {
            expect(GroceryListKindEnum).toEqual({
                MINE: 'MINE',
                PARTNER: 'PARTNER',
            });
        });
    });
});
