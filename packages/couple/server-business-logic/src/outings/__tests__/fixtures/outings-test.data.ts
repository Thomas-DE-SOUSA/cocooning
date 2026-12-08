import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingDetailsInput } from '../../domain/value-objects/outing-details';
import type { PlaceSuggestion } from '../../domain/value-objects/place-suggestion';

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
    latitude: null,
    longitude: null,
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
    latitude: 48.8724276,
    longitude: 2.3592417,
};

// The first bytes of a JPEG and a PNG, enough for detectInstantPhotoContentType; a GIF is not a photo of the app.
export const JPEG_PHOTO = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
export const PNG_PHOTO = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3,
]);
export const GIF_IMAGE = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
export const photoFileKeyOf = (photoId: string | null): string =>
    `${COUPLE_ID}/outing-photos/${photoId}`;
export const PLACE_PAGE = 'https://damimmo.example/';
export const PLACE_IMAGE = 'https://damimmo.example/salle.jpg';

// What Photon finds for an address typed by hand (R15, decision 0071).
export const TYPED_ADDRESS = '39 Boulevard de Magenta, 75010 Paris';
export const MAGENTA_PLACE: PlaceSuggestion = {
    name: '39',
    address: TYPED_ADDRESS,
    postcode: '75010',
    city: 'Paris',
    countryCode: 'fr',
    latitude: 48.8724,
    longitude: 2.3592,
    kind: null,
};
