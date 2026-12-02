import { WishStatusEnum } from './wish-status.enum';

describe('Feature: the status of a wish', () => {
    describe('Scenario: listing the statuses', () => {
        it('has available and set aside, each value equal to its key', () => {
            expect(WishStatusEnum).toEqual({
                AVAILABLE: 'AVAILABLE',
                SET_ASIDE: 'SET_ASIDE',
            });
        });
    });
});
