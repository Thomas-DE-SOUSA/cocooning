import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingDetailsInput } from '../../domain/value-objects/outing-details';

// 11:00 in Paris, the same day there as in UTC.
export const NOW = new Date('2026-12-07T10:00:00.000Z');
export const TODAY = '2026-12-07';
export const MILLISECONDS_PER_HOUR = 3_600_000;
export const COUPLE_ID = 'c0000000-0000-7000-8000-0000000000c1';
export const OTHER_COUPLE_ID = 'c0000000-0000-7000-8000-0000000000c2';
export const PARTNER_A = 'a0000000-0000-7000-8000-00000000000a';
export const PARTNER_B = 'b0000000-0000-7000-8000-00000000000b';
export const STRANGER = 'd0000000-0000-7000-8000-00000000000d';
export const AS_A: ExecutionContext = {
    coupleId: COUPLE_ID,
    userId: PARTNER_A,
};
export const AS_B: ExecutionContext = {
    coupleId: COUPLE_ID,
    userId: PARTNER_B,
};
export const AS_STRANGER: ExecutionContext = {
    coupleId: OTHER_COUPLE_ID,
    userId: STRANGER,
};
export const UNKNOWN_ID = '00000000-0000-7000-8000-0000000000ff';

export const idOf = (counter: number): string =>
    `00000000-0000-7000-8000-${String(counter).padStart(12, '0')}`;

// A date with its name only; the label is set by the given step.
export const DA_MIMMO: Omit<OutingDetailsInput, 'labelId'> = {
    name: 'Da Mimmo',
    address: null,
    countryCode: null,
    priceRange: null,
    fixedPriceCents: null,
    cuisine: null,
    link: null,
    note: null,
};

// A restaurant with every detail filled.
export const FULL_DA_MIMMO: Omit<OutingDetailsInput, 'labelId'> = {
    name: ' Da Mimmo ',
    address: '39 Boulevard de Magenta, 75010 Paris',
    countryCode: null,
    priceRange: 'MEDIUM',
    fixedPriceCents: 2_500,
    cuisine: ' Italienne ',
    link: 'https://damimmo.example/',
    note: ' La burrata ',
};
