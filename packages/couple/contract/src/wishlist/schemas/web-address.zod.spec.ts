import { WISH_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { PreviewWishLinkRequestSchema } from './preview-wish-link.request';
import { SetWishPhotoFromLinkRequestSchema } from './set-wish-photo-from-link.request';

const longest = (): string => {
    const prefix = 'https://boutique.example/';
    return prefix + 'a'.repeat(WISH_LINK_MAX_LENGTH - prefix.length);
};

describe.each([
    ['« Remplir »', PreviewWishLinkRequestSchema, 'url'],
    ['the photo from a link', SetWishPhotoFromLinkRequestSchema, 'imageUrl'],
])('Feature: the address sent to %s (R3)', (_label, schema, field) => {
    it('accepts an https address without its surrounding spaces', () => {
        expect(
            schema.parse({ [field]: ' https://boutique.example/a ' }),
        ).toEqual({ [field]: 'https://boutique.example/a' });
    });

    it('accepts an http address of WISH_LINK_MAX_LENGTH signs', () => {
        expect(schema.safeParse({ [field]: longest() }).success).toBe(true);
    });

    it.each([
        ['an address too long', `${longest()}a`],
        ['a file address', 'file:///etc/passwd'],
        ['a javascript address', 'javascript:alert(1)'],
        ['text that is not an address', 'des baskets'],
        ['an empty address', ' '],
    ])('rejects %s', (_case, value) => {
        expect(schema.safeParse({ [field]: value }).success).toBe(false);
    });
});
