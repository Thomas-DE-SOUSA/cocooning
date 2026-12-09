import { GroceryListKindEnum } from './grocery-list-kind.enum';

describe('Feature: the kind of a grocery list', () => {
    describe('Scenario: listing the values', () => {
        it('has home and mine, each value equal to its key', () => {
            expect(GroceryListKindEnum).toEqual({
                HOME: 'HOME',
                MINE: 'MINE',
            });
        });
    });
});
