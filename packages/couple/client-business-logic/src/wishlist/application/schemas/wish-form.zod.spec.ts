import {
    WISH_DETAIL_MAX_LENGTH,
    WISH_LINK_MAX_LENGTH,
    WISH_NOTE_MAX_LENGTH,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { createWishFormSchema } from './wish-form.zod';

const schema = createWishFormSchema((key) => `t:${key}`);
const EMPTY_DETAILS = {
    price: '',
    size: '',
    shoeSize: '',
    color: '',
    link: '',
    note: '',
    labelId: null,
};
const A_SWEATER = { ...EMPTY_DETAILS, title: 'Pull en laine' };

const issuesOf = (change: Record<string, unknown>) => {
    const result = schema.safeParse({ ...A_SWEATER, ...change });
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe('Feature: the wish typed in the form (R2, R4, R6)', () => {
    describe('Scenario: a wish with only its title', () => {
        it('trims the title, turns empty details into null and wants it « Très envie »', () => {
            expect(schema.parse({ ...A_SWEATER, title: ' Pull ' })).toEqual({
                title: 'Pull',
                price: null,
                size: null,
                shoeSize: null,
                color: null,
                link: null,
                note: null,
                desireLevel: 'MEDIUM',
                labelId: null,
            });
        });
    });

    describe('Scenario: a wish with every detail', () => {
        it('reads the price in euros as cents and keeps the trimmed details', () => {
            expect(
                schema.parse({
                    title: 'Pull',
                    price: ' 59,90 € ',
                    size: ' M ',
                    shoeSize: '38',
                    color: 'Bleu',
                    link: ' https://shop.example/pull ',
                    note: 'Col roulé',
                    desireLevel: 'HIGH',
                    labelId: 'label-1',
                }),
            ).toEqual({
                title: 'Pull',
                price: 5990,
                size: 'M',
                shoeSize: '38',
                color: 'Bleu',
                link: 'https://shop.example/pull',
                note: 'Col roulé',
                desireLevel: 'HIGH',
                labelId: 'label-1',
            });
        });

        it('accepts the longest values and the highest price', () => {
            expect(
                issuesOf({
                    title: 'a'.repeat(WISH_TITLE_MAX_LENGTH),
                    price: '1000000',
                    size: 'a'.repeat(WISH_DETAIL_MAX_LENGTH),
                    note: 'a'.repeat(WISH_NOTE_MAX_LENGTH),
                }),
            ).toEqual([]);
        });
    });

    const tooLong = (max: number) => 'a'.repeat(max + 1);
    const longLink = `https://shop.example/${tooLong(WISH_LINK_MAX_LENGTH)}`;

    it.each([
        ['an empty title', { title: '  ' }, 'title', 'title.errors.required'],
        [
            'a title too long',
            { title: tooLong(WISH_TITLE_MAX_LENGTH) },
            'title',
            'title.errors.tooLong',
        ],
        [
            'a price in words',
            { price: 'douze' },
            'price',
            'price.errors.invalid',
        ],
        ['a negative price', { price: '-3' }, 'price', 'price.errors.invalid'],
        [
            'a fraction of a cent',
            { price: '1,005' },
            'price',
            'price.errors.invalid',
        ],
        [
            'a price too high',
            { price: '1000000,01' },
            'price',
            'price.errors.tooHigh',
        ],
        [
            'a size too long',
            { size: tooLong(WISH_DETAIL_MAX_LENGTH) },
            'size',
            'size.errors.tooLong',
        ],
        [
            'a shoe size too long',
            { shoeSize: tooLong(WISH_DETAIL_MAX_LENGTH) },
            'shoeSize',
            'shoeSize.errors.tooLong',
        ],
        [
            'a colour too long',
            { color: tooLong(WISH_DETAIL_MAX_LENGTH) },
            'color',
            'color.errors.tooLong',
        ],
        [
            'a link that is no address',
            { link: 'pas un lien' },
            'link',
            'link.errors.invalid',
        ],
        [
            'a link that is not http(s)',
            { link: 'ftp://shop.example' },
            'link',
            'link.errors.invalid',
        ],
        ['a link too long', { link: longLink }, 'link', 'link.errors.tooLong'],
        [
            'a note too long',
            { note: tooLong(WISH_NOTE_MAX_LENGTH) },
            'note',
            'note.errors.tooLong',
        ],
        [
            'an unknown desire level',
            { desireLevel: 'MAX' },
            'desireLevel',
            'desireLevel.errors.required',
        ],
    ])(
        'refuses %s with its translated message (decision 0031)',
        (_label, change, path, key) => {
            expect(issuesOf(change)).toEqual([[path, `t:form.${key}`]]);
        },
    );
});
