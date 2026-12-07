import { OutingAreaKindEnum } from './outing-area-kind.enum';

describe('Feature: the area of a date', () => {
    describe('Scenario: listing the values', () => {
        it('has a Paris district, around Paris, France and the world, each value equal to its key', () => {
            expect(OutingAreaKindEnum).toEqual({
                PARIS_DISTRICT: 'PARIS_DISTRICT',
                AROUND_PARIS: 'AROUND_PARIS',
                FRANCE: 'FRANCE',
                WORLD: 'WORLD',
            });
        });
    });
});
