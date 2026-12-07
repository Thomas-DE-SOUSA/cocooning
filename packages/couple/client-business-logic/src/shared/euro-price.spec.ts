import { formatEuroCents, toEuroCents, toEuroText } from './euro-price';

const NARROW_SPACE = '\u202f';
const NO_BREAK_SPACE = '\u00a0';

describe('Feature: an amount in euros, shared by the forms of the couple', () => {
    describe('Scenario: showing a price in French', () => {
        it.each([
            [1250, `12,50${NO_BREAK_SPACE}€`],
            [1200, `12${NO_BREAK_SPACE}€`],
            [5, `0,05${NO_BREAK_SPACE}€`],
            [129999, `1${NARROW_SPACE}299,99${NO_BREAK_SPACE}€`],
        ])('shows %i cents as %p', (priceCents, shown) => {
            expect(formatEuroCents(priceCents, 'fr-FR')).toBe(shown);
        });
    });

    describe('Scenario: the price written back in the form', () => {
        it.each([
            [null, ''],
            [1200, '12'],
            [1250, '12,50'],
            [1205, '12,05'],
            [5, '0,05'],
        ])('writes %p as %p', (priceCents, text) => {
            expect(toEuroText(priceCents)).toBe(text);
        });
    });

    describe('Scenario: reading the price typed in euros', () => {
        it.each([
            ['12', 1200],
            ['12,5', 1250],
            ['12.50', 1250],
            ['0,05', 5],
            ['1 299,99 €', 129999],
            [`1${NARROW_SPACE}299,99€`, 129999],
        ])('reads %p as %i cents', (text, cents) => {
            expect(toEuroCents(text)).toBe(cents);
        });

        it.each(['douze', '12,505', '-3', '12,', ',50', '1.2.3', ''])(
            'reads %p as no amount',
            (text) => {
                expect(toEuroCents(text)).toBeNull();
            },
        );
    });
});
