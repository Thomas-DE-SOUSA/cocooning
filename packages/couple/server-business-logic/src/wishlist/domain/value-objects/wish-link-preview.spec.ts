import {
    WISH_LINK_MAX_LENGTH,
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { type WishLinkPreview, toWishLinkPreview } from './wish-link-preview';

const NOTHING: WishLinkPreview = {
    title: null,
    imageUrl: null,
    priceCents: null,
};

const preview = (raw: Partial<WishLinkPreview>): WishLinkPreview =>
    toWishLinkPreview({ ...NOTHING, ...raw });

describe('Feature: what « Remplir » keeps of a page (R3)', () => {
    describe('Scenario: values the wish form accepts', () => {
        it('keeps them, the title on one line without surrounding spaces', () => {
            expect(
                preview({
                    title: '  Baskets\n  blanches ',
                    imageUrl: 'https://boutique.example/b.jpg',
                    priceCents: 12_990,
                }),
            ).toEqual({
                title: 'Baskets blanches',
                imageUrl: 'https://boutique.example/b.jpg',
                priceCents: 12_990,
            });
        });

        it('cuts a long title to WISH_TITLE_MAX_LENGTH', () => {
            const title = preview({ title: 'a'.repeat(300) }).title;
            expect(title).toHaveLength(WISH_TITLE_MAX_LENGTH);
        });

        it('keeps a free gift and the highest price', () => {
            expect(preview({ priceCents: 0 }).priceCents).toBe(0);
            expect(
                preview({ priceCents: WISH_PRICE_MAX_CENTS }).priceCents,
            ).toBe(WISH_PRICE_MAX_CENTS);
        });

        it('keeps nothing when the page gives nothing', () => {
            expect(preview({})).toEqual(NOTHING);
        });
    });

    describe('Scenario: values the wish form would refuse are left out', () => {
        it.each([
            ['a blank title', { title: '   ' }],
            [
                'an image that is not an http(s) address',
                { imageUrl: 'data:image/png;base64,AA' },
            ],
            [
                'an image address too long',
                {
                    imageUrl: `https://a.example/${'a'.repeat(WISH_LINK_MAX_LENGTH)}`,
                },
            ],
            ['a negative price', { priceCents: -1 }],
            ['a fractional price', { priceCents: 12.5 }],
            ['a price too high', { priceCents: WISH_PRICE_MAX_CENTS + 1 }],
        ])('drops %s', (_label, raw) => {
            expect(preview(raw)).toEqual(NOTHING);
        });
    });
});
