import { WISH_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { CreateWishLabelRequestSchema } from './create-wish-label.request';
import { EditWishLabelRequestSchema } from './edit-wish-label.request';
import { MarkWishClaimPurchasedRequestSchema } from './mark-wish-claim-purchased.request';
import { WishLabelParamsRequestSchema } from './wish-label-params.request';
import { WishParamsRequestSchema } from './wish-params.request';

const UUID = '01936b2e-7c4a-7000-8000-0000000000b1';
const CLOTHES = { name: 'Vêtements', color: 'SAGE' };

describe.each([
    ['create', CreateWishLabelRequestSchema],
    ['edit', EditWishLabelRequestSchema],
])('Feature: the wish label sent to %s (R6)', (_action, schema) => {
    it('accepts a name without its surrounding spaces and a colour', () => {
        expect(schema.parse({ ...CLOTHES, name: ' Vêtements ' })).toEqual(
            CLOTHES,
        );
    });

    it('accepts the longest name', () => {
        const name = 'a'.repeat(WISH_LABEL_NAME_MAX_LENGTH);
        expect(schema.safeParse({ ...CLOTHES, name }).success).toBe(true);
    });

    it.each([
        ['an empty name', { name: ' ' }],
        [
            'a name too long',
            { name: 'a'.repeat(WISH_LABEL_NAME_MAX_LENGTH + 1) },
        ],
        ['a colour outside the palette', { color: 'RED' }],
    ])('rejects %s', (_label, change) => {
        expect(schema.safeParse({ ...CLOTHES, ...change }).success).toBe(false);
    });
});

describe('Feature: the wish or label named in a route', () => {
    it('accepts UUIDs', () => {
        expect(WishParamsRequestSchema.parse({ wishId: UUID })).toEqual({
            wishId: UUID,
        });
        expect(
            WishLabelParamsRequestSchema.parse({ wishLabelId: UUID }),
        ).toEqual({ wishLabelId: UUID });
    });

    it.each([['not-a-uuid'], ['']])('rejects %p', (id) => {
        expect(WishParamsRequestSchema.safeParse({ wishId: id }).success).toBe(
            false,
        );
        expect(
            WishLabelParamsRequestSchema.safeParse({ wishLabelId: id }).success,
        ).toBe(false);
    });
});

describe('Feature: the « Acheté » box (R8)', () => {
    it.each([[true], [false]])('accepts %p', (purchased) => {
        expect(
            MarkWishClaimPurchasedRequestSchema.parse({ purchased }),
        ).toEqual({ purchased });
    });

    it.each([['yes'], [undefined]])('rejects %p', (purchased) => {
        expect(
            MarkWishClaimPurchasedRequestSchema.safeParse({ purchased })
                .success,
        ).toBe(false);
    });
});
