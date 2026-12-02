import {
    WISH_DETAIL_MAX_LENGTH,
    WISH_LINK_MAX_LENGTH,
    WISH_NOTE_MAX_LENGTH,
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { CreateWishRequestSchema } from './create-wish.request';
import { EditWishRequestSchema } from './edit-wish.request';

const SCARF = {
    title: 'Écharpe',
    priceCents: null,
    size: null,
    shoeSize: null,
    color: null,
    link: null,
    note: null,
    desireLevel: 'MEDIUM',
    labelId: null,
};

describe.each([
    ['create', CreateWishRequestSchema],
    ['edit', EditWishRequestSchema],
])('Feature: the details sent to %s a wish (R2, R4, R6)', (_action, schema) => {
    it('accepts the texts without their surrounding spaces', () => {
        expect(
            schema.parse({ ...SCARF, title: ' Écharpe ', color: ' Rouge ' }),
        ).toMatchObject({ title: 'Écharpe', color: 'Rouge' });
    });

    it('accepts every bound exactly', () => {
        const body = {
            ...SCARF,
            title: 'a'.repeat(WISH_TITLE_MAX_LENGTH),
            priceCents: WISH_PRICE_MAX_CENTS,
            size: 'a'.repeat(WISH_DETAIL_MAX_LENGTH),
            link: 'a'.repeat(WISH_LINK_MAX_LENGTH),
            note: 'a'.repeat(WISH_NOTE_MAX_LENGTH),
            labelId: '01936b2e-7c4a-7000-8000-0000000000b1',
        };
        expect(schema.safeParse(body).success).toBe(true);
    });

    it.each([['HIGH'], ['MEDIUM'], ['LOW']])(
        'accepts the level %s (R4)',
        (desireLevel) => {
            expect(schema.safeParse({ ...SCARF, desireLevel }).success).toBe(
                true,
            );
        },
    );

    it.each([
        ['an empty title', { title: ' ' }],
        ['a title too long', { title: 'a'.repeat(WISH_TITLE_MAX_LENGTH + 1) }],
        ['a negative price', { priceCents: -1 }],
        ['a price in fractions of a cent', { priceCents: 1.5 }],
        ['a price too high', { priceCents: WISH_PRICE_MAX_CENTS + 1 }],
        ['a size too long', { size: 'a'.repeat(WISH_DETAIL_MAX_LENGTH + 1) }],
        [
            'a shoe size too long',
            { shoeSize: 'a'.repeat(WISH_DETAIL_MAX_LENGTH + 1) },
        ],
        ['a link too long', { link: 'a'.repeat(WISH_LINK_MAX_LENGTH + 1) }],
        ['a note too long', { note: 'a'.repeat(WISH_NOTE_MAX_LENGTH + 1) }],
        ['an unknown level', { desireLevel: 'URGENT' }],
        ['a label that is not a UUID', { labelId: 'vêtements' }],
        ['a missing note', { note: undefined }],
    ])('rejects %s', (_label, change) => {
        expect(schema.safeParse({ ...SCARF, ...change }).success).toBe(false);
    });
});
