import { WishDesireLevelEnum } from './wish-desire-level.enum';

describe('Feature: how much a partner wants a wish', () => {
    describe('Scenario: listing the levels', () => {
        it('has the three levels, each value equal to its key', () => {
            expect(WishDesireLevelEnum).toEqual({
                HIGH: 'HIGH',
                MEDIUM: 'MEDIUM',
                LOW: 'LOW',
            });
        });
    });
});
