import { OutingAreaKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { OutingAddress } from '../value-objects/outing-address.vo';
import { OutingArea } from '../value-objects/outing-area.vo';

const FRANCE = 'FR';
const FRENCH_POSTCODE = /(?<!\d)\d{5}(?!\d)/g;
const PARIS_DISTRICT_POSTCODE = /^750(0[1-9]|1\d|20)$/;
// The 16th district has two postcodes; 75116 is its northern half.
const PARIS_SIXTEENTH_NORTH = '75116';
const PARIS_SIXTEENTH = 16;
// Seine-et-Marne, Yvelines, Essonne, Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne, Val-d'Oise.
const AROUND_PARIS_DEPARTMENTS: ReadonlySet<string> = new Set([
    '77',
    '78',
    '91',
    '92',
    '93',
    '94',
    '95',
]);

// The postcode closes a French address: the last group of exactly five digits.
const lastPostcodeIn = (address: string): string | null =>
    [...address.matchAll(FRENCH_POSTCODE)].map(([code]) => code).pop() ?? null;

const areaOfFrenchPostcode = (postcode: string): OutingArea => {
    if (postcode === PARIS_SIXTEENTH_NORTH)
        return OutingArea.parisDistrict(PARIS_SIXTEENTH);
    if (PARIS_DISTRICT_POSTCODE.test(postcode))
        return OutingArea.parisDistrict(Number(postcode.slice(3)));
    if (AROUND_PARIS_DEPARTMENTS.has(postcode.slice(0, 2)))
        return OutingArea.of(OutingAreaKindEnum.AROUND_PARIS);
    return OutingArea.of(OutingAreaKindEnum.FRANCE);
};

// R10, decision 0069: the area, computed at each write of the address and stored, never at a read. A known country
// other than France is the world; otherwise France is assumed and the postcode decides; without one, no area.
export const resolveOutingArea = (
    address: OutingAddress | null,
): OutingArea | null => {
    if (address === null) return null;
    if (address.countryCode !== null && address.countryCode !== FRANCE)
        return OutingArea.of(OutingAreaKindEnum.WORLD);
    const postcode = lastPostcodeIn(address.value);
    return postcode === null ? null : areaOfFrenchPostcode(postcode);
};
