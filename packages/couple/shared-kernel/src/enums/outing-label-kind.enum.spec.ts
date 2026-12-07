import { OutingLabelKindEnum } from './outing-label-kind.enum';

describe('Feature: the kind of a date label', () => {
    describe('Scenario: listing the values', () => {
        it('has restaurant and custom, each value equal to its key', () => {
            expect(OutingLabelKindEnum).toEqual({
                RESTAURANT: 'RESTAURANT',
                CUSTOM: 'CUSTOM',
            });
        });
    });
});
