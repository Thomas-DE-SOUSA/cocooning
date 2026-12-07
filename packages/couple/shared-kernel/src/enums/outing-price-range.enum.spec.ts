import { OutingPriceRangeEnum } from './outing-price-range.enum';

describe('Feature: the price range of a date', () => {
    describe('Scenario: listing the values', () => {
        it('has low, medium and high, each value equal to its key', () => {
            expect(OutingPriceRangeEnum).toEqual({
                LOW: 'LOW',
                MEDIUM: 'MEDIUM',
                HIGH: 'HIGH',
            });
        });
    });
});
