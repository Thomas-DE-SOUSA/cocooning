import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_CUISINE_MAX_LENGTH,
    OUTING_FIXED_PRICE_MAX_CENTS,
    OUTING_LINK_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
    OUTING_NOTE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { createOutingFormSchema } from './outing-form.zod';

const schema = createOutingFormSchema((key) => `t:${key}`);
const A_MUSEUM = {
    labelId: 'label-1',
    name: 'Musée de l’Orangerie',
    address: '',
    priceRange: null,
    fixedPrice: '',
    cuisine: '',
    link: '',
    note: '',
};

const issuesOf = (change: Record<string, unknown>) => {
    const result = schema.safeParse({ ...A_MUSEUM, ...change });
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe('Feature: the date typed in the form (R1, R3 to R5)', () => {
    it('keeps a label and a name, turns empty details into null, and shares it', () => {
        expect(schema.parse({ ...A_MUSEUM, name: ' Orangerie ' })).toEqual({
            labelId: 'label-1',
            name: 'Orangerie',
            address: null,
            countryCode: null,
            latitude: null,
            longitude: null,
            priceRange: null,
            fixedPrice: null,
            cuisine: null,
            link: null,
            note: null,
            visibility: 'SHARED',
        });
    });

    it('reads the fixed price in euros as cents, with the range beside it (R4)', () => {
        expect(
            schema.parse({
                ...A_MUSEUM,
                address: ' Jardin des Tuileries, 75001 Paris ',
                countryCode: 'FR',
                latitude: 48.8638,
                longitude: 2.3226,
                priceRange: 'LOW',
                fixedPrice: '12,50 €',
                cuisine: 'Italien',
                link: ' https://musee.example ',
                note: 'Les Nymphéas',
                visibility: 'PRIVATE',
            }),
        ).toEqual({
            labelId: 'label-1',
            name: 'Musée de l’Orangerie',
            address: 'Jardin des Tuileries, 75001 Paris',
            countryCode: 'FR',
            latitude: 48.8638,
            longitude: 2.3226,
            priceRange: 'LOW',
            fixedPrice: 1250,
            cuisine: 'Italien',
            link: 'https://musee.example',
            note: 'Les Nymphéas',
            visibility: 'PRIVATE',
        });
    });

    it('accepts a free entry and the highest price', () => {
        expect(issuesOf({ fixedPrice: '0' })).toEqual([]);
        expect(
            issuesOf({
                fixedPrice: String(OUTING_FIXED_PRICE_MAX_CENTS / 100),
            }),
        ).toEqual([]);
    });

    it.each([
        ['no label', { labelId: null }, 'labelId', 'label.errors.required'],
        [
            'a latitude without its longitude',
            { latitude: 48.86 },
            'longitude',
            'position.errors.invalid',
        ],
        ['an empty label', { labelId: '' }, 'labelId', 'label.errors.required'],
        ['an empty name', { name: '  ' }, 'name', 'name.errors.required'],
        [
            'a name too long',
            { name: 'a'.repeat(OUTING_NAME_MAX_LENGTH + 1) },
            'name',
            'name.errors.tooLong',
        ],
        [
            'an address too long',
            { address: 'a'.repeat(OUTING_ADDRESS_MAX_LENGTH + 1) },
            'address',
            'address.errors.tooLong',
        ],
        [
            'a price that is no amount',
            { fixedPrice: 'douze' },
            'fixedPrice',
            'fixedPrice.errors.invalid',
        ],
        [
            'a price too high',
            { fixedPrice: String(OUTING_FIXED_PRICE_MAX_CENTS / 100 + 1) },
            'fixedPrice',
            'fixedPrice.errors.tooHigh',
        ],
        [
            'a cuisine too long',
            { cuisine: 'a'.repeat(OUTING_CUISINE_MAX_LENGTH + 1) },
            'cuisine',
            'cuisine.errors.tooLong',
        ],
        [
            'a link that is no web address',
            { link: 'musee' },
            'link',
            'link.errors.invalid',
        ],
        [
            'a link too long',
            { link: `https://${'a'.repeat(OUTING_LINK_MAX_LENGTH)}` },
            'link',
            'link.errors.tooLong',
        ],
        [
            'a note too long',
            { note: 'a'.repeat(OUTING_NOTE_MAX_LENGTH + 1) },
            'note',
            'note.errors.tooLong',
        ],
    ])(
        'refuses %s with its translated message (decision 0031)',
        (_label, change, path, key) => {
            expect(issuesOf(change)).toEqual([[path, `t:form.${key}`]]);
        },
    );
});
