import { OutingAddress } from '../value-objects/outing-address.vo';
import { resolveOutingArea } from './outing-area.resolver';

const areaOf = (address: string | null, countryCode: string | null = null) => {
    const area = resolveOutingArea(OutingAddress.create(address, countryCode));
    return area === null ? null : { kind: area.kind, district: area.district };
};

describe('Feature: where a date is, read from its address (R10)', () => {
    describe('Scenario: an address in Paris', () => {
        it.each([
            ['the first district', '1 rue de Rivoli, 75001 Paris', 1],
            ['the twentieth district', '75020 Paris', 20],
            ['the tenth district', '39 Boulevard de Magenta, 75010 Paris', 10],
            ['the northern half of the sixteenth', '75116 Paris', 16],
            ['the southern half of the sixteenth', '75016 Paris', 16],
        ])('gives %s', (_label, address, district) => {
            expect(areaOf(address)).toEqual({
                kind: 'PARIS_DISTRICT',
                district,
            });
        });

        it.each([
            ['75000, not a district', '75000 Paris'],
            ['75021, past the twentieth', '75021 Paris'],
            ['75100, not a district', '75100 Paris'],
        ])('falls back on France for %s', (_label, address) => {
            expect(areaOf(address)).toEqual({ kind: 'FRANCE', district: null });
        });
    });

    describe('Scenario: around Paris', () => {
        it.each([
            ['77000'],
            ['78000'],
            ['91000'],
            ['92100'],
            ['93100'],
            ['94200'],
            ['95000'],
        ])('gives around Paris for %s', (postcode) => {
            expect(areaOf(`1 rue X, ${postcode} Ville`)).toEqual({
                kind: 'AROUND_PARIS',
                district: null,
            });
        });
    });

    describe('Scenario: elsewhere', () => {
        it('gives France for a postcode outside Île-de-France', () => {
            expect(areaOf('Vieux-Port, 13001 Marseille')).toEqual({
                kind: 'FRANCE',
                district: null,
            });
        });

        it('reads the last group of five digits, never a longer number', () => {
            expect(areaOf('Tél 0612345678, 13001 Marseille')).toEqual({
                kind: 'FRANCE',
                district: null,
            });
            expect(areaOf('123456 rue X')).toBeNull();
        });

        it('gives the world for a place found in another country, whatever its postcode', () => {
            expect(areaOf('Via Roma 1, 00100 Roma', 'IT')).toEqual({
                kind: 'WORLD',
                district: null,
            });
        });

        it('reads the postcode of a place found in France', () => {
            expect(areaOf('75011 Paris', 'fr')).toEqual({
                kind: 'PARIS_DISTRICT',
                district: 11,
            });
        });
    });

    describe('Scenario: no area', () => {
        it.each([
            ['without an address', null],
            ['without a postcode', 'Chez Paul, Paris'],
        ])('gives none %s', (_label, address) => {
            expect(areaOf(address)).toBeNull();
        });
    });
});
