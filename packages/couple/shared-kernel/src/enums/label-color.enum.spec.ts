import { LabelColorEnum } from './label-color.enum';

describe('Feature: the colour of a label, agenda or wishes', () => {
    describe('Scenario: listing the colours', () => {
        it('has the eight tints of the palette, each value equal to its key', () => {
            expect(LabelColorEnum).toEqual({
                SAGE: 'SAGE',
                ROSE: 'ROSE',
                TERRACOTTA: 'TERRACOTTA',
                OCHRE: 'OCHRE',
                SLATE: 'SLATE',
                PLUM: 'PLUM',
                MINT: 'MINT',
                PEBBLE: 'PEBBLE',
            });
        });
    });
});
