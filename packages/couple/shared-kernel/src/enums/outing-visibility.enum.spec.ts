import { OutingVisibilityEnum } from './outing-visibility.enum';

describe('Feature: the visibility of a date', () => {
    describe('Scenario: listing the values', () => {
        it('has shared and private, each value equal to its key', () => {
            expect(OutingVisibilityEnum).toEqual({
                SHARED: 'SHARED',
                PRIVATE: 'PRIVATE',
            });
        });
    });
});
