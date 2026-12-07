import { readOutingLinkPage } from './outing-link-page';

const PAGE_URL = new URL('https://damimmo.example/fr/');

const jsonLd = (data: unknown): string =>
    `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

const RESTAURANT = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    'name': 'Da Mimmo',
    'image': ['/salle.jpg'],
    'priceRange': '€€',
    'address': {
        '@type': 'PostalAddress',
        'streetAddress': '39 Boulevard de Magenta',
        'postalCode': '75010',
        'addressLocality': 'Paris',
        'addressCountry': 'FR',
    },
};

const NOTHING = {
    name: null,
    imageUrl: null,
    address: null,
    countryCode: null,
    priceRange: null,
};

describe('Feature: « Remplir » reads a page of a place (R6, decision 0069)', () => {
    it('reads the schema.org Restaurant: name, image resolved against the page, address, country, price range', () => {
        expect(readOutingLinkPage(jsonLd(RESTAURANT), PAGE_URL)).toEqual({
            name: 'Da Mimmo',
            imageUrl: 'https://damimmo.example/salle.jpg',
            address: '39 Boulevard de Magenta, 75010 Paris',
            countryCode: 'FR',
            priceRange: 'MEDIUM',
        });
    });

    it.each([
        ['LocalBusiness'],
        ['TouristAttraction'],
        ['Museum'],
        [['FoodEstablishment', 'BarOrPub']],
    ])('reads a place of type %j, in a @graph', (type) => {
        const page = jsonLd({
            '@graph': [
                { '@type': 'WebSite', 'name': 'Site' },
                { '@type': type, 'name': 'Le lieu' },
            ],
        });
        expect(readOutingLinkPage(page, PAGE_URL).name).toBe('Le lieu');
    });

    it.each([
        ['€', 'LOW'],
        ['$$', 'MEDIUM'],
        [' £££ ', 'HIGH'],
        ['€€€€', 'HIGH'],
        ['€€-€€€', null],
        ['10-20 €', null],
        ['', null],
    ])('reads the price range %j as %s', (priceRange, expected) => {
        const page = jsonLd({ ...RESTAURANT, priceRange });
        expect(readOutingLinkPage(page, PAGE_URL).priceRange).toBe(expected);
    });

    it('reads an address written as one text, and a country given by its name node', () => {
        const page = jsonLd({
            ...RESTAURANT,
            address: '39 Boulevard de Magenta, 75010 Paris',
        });
        expect(readOutingLinkPage(page, PAGE_URL)).toMatchObject({
            address: '39 Boulevard de Magenta, 75010 Paris',
            countryCode: null,
        });
        const named = jsonLd({
            ...RESTAURANT,
            address: { addressCountry: { name: 'IT' } },
        });
        expect(readOutingLinkPage(named, PAGE_URL)).toMatchObject({
            address: null,
            countryCode: 'IT',
        });
    });

    it('falls back on the Open Graph tags, then on the <title>', () => {
        const page = [
            '<meta property="og:title" content="Da Mimmo &amp; fils">',
            '<meta property="og:image" content="https://cdn.example/a.jpg">',
            '<meta property="business:contact_data:street_address" content="39 Boulevard de Magenta">',
            '<meta property="business:contact_data:postal_code" content="75010">',
            '<meta property="business:contact_data:locality" content="Paris">',
        ].join('');
        expect(readOutingLinkPage(page, PAGE_URL)).toEqual({
            ...NOTHING,
            name: 'Da Mimmo & fils',
            imageUrl: 'https://cdn.example/a.jpg',
            address: '39 Boulevard de Magenta, 75010 Paris',
        });
        expect(
            readOutingLinkPage('<title>Da Mimmo</title>', PAGE_URL).name,
        ).toBe('Da Mimmo');
    });

    it('reads an Open Graph locality alone', () => {
        const page =
            '<meta property="business:contact_data:locality" content="Paris">';
        expect(readOutingLinkPage(page, PAGE_URL).address).toBe('Paris');
    });

    it('answers nothing for a page without data, a product, or a malformed JSON-LD', () => {
        expect(readOutingLinkPage('<p>Bonjour</p>', PAGE_URL)).toEqual(NOTHING);
        expect(
            readOutingLinkPage(jsonLd({ '@type': 'Product' }), PAGE_URL),
        ).toEqual(NOTHING);
        expect(
            readOutingLinkPage(
                '<script type="application/ld+json">{</script>',
                PAGE_URL,
            ),
        ).toEqual(NOTHING);
    });

    it('drops an image address that cannot be resolved', () => {
        const page = jsonLd({ ...RESTAURANT, image: 'http://[' });
        expect(readOutingLinkPage(page, PAGE_URL).imageUrl).toBeNull();
    });
});
