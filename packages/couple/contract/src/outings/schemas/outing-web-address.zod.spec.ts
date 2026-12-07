import { OUTING_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { PreviewOutingLinkRequestSchema } from './preview-outing-link.request';
import { SetOutingPhotoFromLinkRequestSchema } from './set-outing-photo-from-link.request';

const longest = (): string => {
    const prefix = 'https://lieu.example/';
    return `${prefix}${'a'.repeat(OUTING_LINK_MAX_LENGTH - prefix.length)}`;
};

describe.each([
    ['« Remplir »', PreviewOutingLinkRequestSchema, 'url'],
    ['the photo of the link', SetOutingPhotoFromLinkRequestSchema, 'imageUrl'],
])('Feature: the address sent to %s (R6)', (_label, schema, field) => {
    it('accepts an https address without its surrounding spaces', () => {
        expect(schema.parse({ [field]: ' https://damimmo.example/ ' })).toEqual(
            { [field]: 'https://damimmo.example/' },
        );
    });

    it('accepts http and the longest address', () => {
        expect(
            schema.safeParse({ [field]: 'http://damimmo.example/' }).success,
        ).toBe(true);
        expect(schema.safeParse({ [field]: longest() }).success).toBe(true);
    });

    it.each([
        ['an address too long', `${longest()}a`],
        ['a file address', 'file:///etc/passwd'],
        ['a text that is no address', 'da mimmo'],
    ])('rejects %s', (_case, value) => {
        expect(schema.safeParse({ [field]: value }).success).toBe(false);
    });
});
