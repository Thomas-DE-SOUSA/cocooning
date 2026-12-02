import { readWishLinkPage } from './wish-link-page';

const PAGE_URL = new URL('https://shop.example/produits/baskets?ref=1');

const jsonLd = (data: unknown): string =>
    `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

const read = (html: string) => readWishLinkPage(html, PAGE_URL);

describe('Feature: « Remplir » reads a shop page, without AI (R3, decision 0061)', () => {
    describe('Scenario: the Open Graph tags of the page', () => {
        it('reads the title, the image against the page address and a price in euros', () => {
            expect(
                read(`<head>
                    <meta property="og:title" content="Baskets &amp; chaussettes &#233;t&#xE9;">
                    <meta content='/img/baskets.jpg' property='og:image'>
                    <meta property="product:price:amount" content="129,90">
                    <meta property="product:price:currency" content="EUR">
                </head>`),
            ).toEqual({
                title: 'Baskets & chaussettes été',
                imageUrl: 'https://shop.example/img/baskets.jpg',
                priceCents: 12_990,
            });
        });

        it('keeps the first tag of a kind and reads og:price:* too', () => {
            expect(
                read(`<meta name="og:title" content="Première">
                    <meta name="og:title" content="Seconde">
                    <meta property="og:price:amount" content="15">
                    <meta property="og:price:currency" content="eur">`),
            ).toEqual({ title: 'Première', imageUrl: null, priceCents: 1500 });
        });

        it('leaves out a price in another currency or without one', () => {
            expect(
                read(`<meta property="product:price:amount" content="20">
                    <meta property="product:price:currency" content="USD">`)
                    .priceCents,
            ).toBeNull();
            expect(
                read('<meta property="product:price:amount" content="20">')
                    .priceCents,
            ).toBeNull();
        });

        it('falls back on the <title> of the page', () => {
            expect(read('<title>Ma boutique &amp; moi</title>').title).toBe(
                'Ma boutique & moi',
            );
        });

        it('finds nothing on a page without data', () => {
            expect(read('<p>Bonjour</p>')).toEqual({
                title: null,
                imageUrl: null,
                priceCents: null,
            });
        });
    });

    describe('Scenario: the schema.org Product of the page, preferred to its tags', () => {
        it('reads the name, the first image and the offer in euros', () => {
            expect(
                read(
                    '<meta property="og:title" content="Baskets | Boutique">' +
                        jsonLd({
                            '@type': 'Product',
                            'name': 'Baskets',
                            'image': [
                                'https://cdn.example/1.jpg',
                                'https://cdn.example/2.jpg',
                            ],
                            'offers': { price: '89.5', priceCurrency: 'EUR' },
                        }),
                ),
            ).toEqual({
                title: 'Baskets',
                imageUrl: 'https://cdn.example/1.jpg',
                priceCents: 8950,
            });
        });

        it('finds a Product in a @graph, with an ImageObject and an AggregateOffer', () => {
            expect(
                read(
                    jsonLd({
                        '@graph': [
                            { '@type': 'WebPage', 'name': 'Page' },
                            {
                                '@type': ['Product', 'Thing'],
                                'name': 'Lampe',
                                'image': { url: '/lampe.png' },
                                'offers': [
                                    { lowPrice: 42, priceCurrency: 'EUR' },
                                ],
                            },
                        ],
                    }),
                ),
            ).toEqual({
                title: 'Lampe',
                imageUrl: 'https://shop.example/lampe.png',
                priceCents: 4200,
            });
        });

        it('reads a price from its priceSpecification', () => {
            expect(
                read(
                    jsonLd([
                        {
                            '@type': 'Product',
                            'name': 'Pull',
                            'offers': {
                                priceSpecification: {
                                    price: '1 299,00',
                                    priceCurrency: 'EUR',
                                },
                            },
                        },
                    ]),
                ).priceCents,
            ).toBe(129_900);
        });

        it('completes a Product without price or image with the Open Graph tags', () => {
            expect(
                read(
                    '<meta property="og:image" content="https://cdn.example/og.jpg">' +
                        '<meta property="product:price:amount" content="10">' +
                        '<meta property="product:price:currency" content="EUR">' +
                        jsonLd({
                            '@type': 'Product',
                            'name': 'Bol',
                            'offers': {
                                price: 'gratuit',
                                priceCurrency: 'EUR',
                            },
                        }),
                ),
            ).toEqual({
                title: 'Bol',
                imageUrl: 'https://cdn.example/og.jpg',
                priceCents: 1000,
            });
        });

        it('skips a malformed block and a block without Product', () => {
            expect(
                read(
                    '<script type="application/ld+json">{ broken</script>' +
                        jsonLd({
                            '@type': 'Organization',
                            'name': 'Boutique',
                        }) +
                        jsonLd({ '@type': 'Product', 'name': 42, 'image': 7 }) +
                        '<meta property="og:title" content="Repli">',
                ),
            ).toEqual({ title: 'Repli', imageUrl: null, priceCents: null });
        });

        it('drops an image address that cannot be resolved', () => {
            expect(
                read('<meta property="og:image" content="http://[bad">')
                    .imageUrl,
            ).toBeNull();
        });
    });
});
