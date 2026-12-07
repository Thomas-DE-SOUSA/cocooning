import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_CUISINE_MAX_LENGTH,
    OUTING_FIXED_PRICE_MAX_CENTS,
    OUTING_LATITUDE_MAX_DEGREES,
    OUTING_LINK_MAX_LENGTH,
    OUTING_LONGITUDE_MAX_DEGREES,
    OUTING_NAME_MAX_LENGTH,
    OUTING_NOTE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { CreateOutingRequestSchema } from './create-outing.request';
import { EditOutingRequestSchema } from './edit-outing.request';

const LABEL_ID = '01936b2e-7c4a-7000-8000-0000000000b1';

const DA_MIMMO = {
    name: 'Da Mimmo',
    labelId: LABEL_ID,
    address: null,
    countryCode: null,
    priceRange: null,
    fixedPriceCents: null,
    cuisine: null,
    link: null,
    note: null,
    latitude: null,
    longitude: null,
    visibility: 'SHARED',
};

describe.each([
    ['create', CreateOutingRequestSchema],
    ['edit', EditOutingRequestSchema],
])('Feature: the details sent to %s a date (R3 to R5)', (_action, schema) => {
    it('accepts the texts without their surrounding spaces', () => {
        expect(
            schema.parse({
                ...DA_MIMMO,
                name: ' Da Mimmo ',
                cuisine: ' Pizza ',
            }),
        ).toMatchObject({ name: 'Da Mimmo', cuisine: 'Pizza' });
    });

    it('accepts every bound exactly', () => {
        const body = {
            ...DA_MIMMO,
            name: 'a'.repeat(OUTING_NAME_MAX_LENGTH),
            address: 'a'.repeat(OUTING_ADDRESS_MAX_LENGTH),
            countryCode: 'it',
            priceRange: 'HIGH',
            fixedPriceCents: OUTING_FIXED_PRICE_MAX_CENTS,
            cuisine: 'a'.repeat(OUTING_CUISINE_MAX_LENGTH),
            link: 'a'.repeat(OUTING_LINK_MAX_LENGTH),
            note: 'a'.repeat(OUTING_NOTE_MAX_LENGTH),
            latitude: -OUTING_LATITUDE_MAX_DEGREES,
            longitude: OUTING_LONGITUDE_MAX_DEGREES,
        };
        expect(schema.safeParse(body).success).toBe(true);
    });

    it('accepts the position of a place found (decision 0069)', () => {
        expect(
            schema.parse({ ...DA_MIMMO, latitude: 48.87, longitude: 2.36 }),
        ).toMatchObject({ latitude: 48.87, longitude: 2.36 });
    });

    it('accepts a free entry, at zero cents (R4)', () => {
        expect(
            schema.safeParse({ ...DA_MIMMO, fixedPriceCents: 0 }).success,
        ).toBe(true);
    });

    it.each([
        ['an empty name', { name: ' ' }],
        ['a name too long', { name: 'a'.repeat(OUTING_NAME_MAX_LENGTH + 1) }],
        ['no label (R3)', { labelId: null }],
        ['a label that is not a UUID', { labelId: 'resto' }],
        [
            'an address too long',
            { address: 'a'.repeat(OUTING_ADDRESS_MAX_LENGTH + 1) },
        ],
        ['a country of three letters', { countryCode: 'FRA' }],
        ['an unknown price range', { priceRange: 'FREE' }],
        ['a negative price', { fixedPriceCents: -1 }],
        ['a price in fractions of a cent', { fixedPriceCents: 1.5 }],
        [
            'a price too high',
            { fixedPriceCents: OUTING_FIXED_PRICE_MAX_CENTS + 1 },
        ],
        [
            'a cuisine too long',
            { cuisine: 'a'.repeat(OUTING_CUISINE_MAX_LENGTH + 1) },
        ],
        ['a link too long', { link: 'a'.repeat(OUTING_LINK_MAX_LENGTH + 1) }],
        ['a note too long', { note: 'a'.repeat(OUTING_NOTE_MAX_LENGTH + 1) }],
        ['a missing note', { note: undefined }],
        [
            'a latitude past the pole',
            { latitude: OUTING_LATITUDE_MAX_DEGREES + 0.1, longitude: 0 },
        ],
        [
            'a longitude past the antimeridian',
            { latitude: 0, longitude: -OUTING_LONGITUDE_MAX_DEGREES - 0.1 },
        ],
        ['a latitude without its longitude', { latitude: 48.87 }],
        ['a longitude without its latitude', { longitude: 2.36 }],
        ['a missing position', { latitude: undefined, longitude: undefined }],
    ])('rejects %s', (_label, change) => {
        expect(schema.safeParse({ ...DA_MIMMO, ...change }).success).toBe(
            false,
        );
    });
});

describe('Feature: the visibility chosen at creation (R1)', () => {
    it.each([['SHARED'], ['PRIVATE']])('accepts %s', (visibility) => {
        expect(
            CreateOutingRequestSchema.safeParse({ ...DA_MIMMO, visibility })
                .success,
        ).toBe(true);
    });

    it('rejects a date without its visibility', () => {
        expect(
            CreateOutingRequestSchema.safeParse({
                ...DA_MIMMO,
                visibility: undefined,
            }).success,
        ).toBe(false);
    });
});
