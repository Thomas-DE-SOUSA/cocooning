import {
    type OutingPriceRange,
    OutingPriceRangeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    isJsonLdNode,
    jsonLdImage,
    jsonLdText,
    pageJsonLdNode,
} from '../../../../web-reading';

export type PagePlace = {
    readonly name: string | null;
    readonly imageUrl: string | null;
    readonly address: string | null;
    readonly countryCode: string | null;
    readonly priceRange: OutingPriceRange | null;
};

// The schema.org types of a place to go to (decision 0069): a restaurant, a bar, a museum, a park, a hotel…
const PLACE_TYPES: ReadonlyArray<string> = [
    'Restaurant',
    'FoodEstablishment',
    'BarOrPub',
    'CafeOrCoffeeShop',
    'Bakery',
    'IceCreamShop',
    'Winery',
    'Brewery',
    'LocalBusiness',
    'EntertainmentBusiness',
    'NightClub',
    'MovieTheater',
    'TouristAttraction',
    'Museum',
    'ArtGallery',
    'Park',
    'LodgingBusiness',
    'Hotel',
];
const PRICE_RANGES: ReadonlyArray<OutingPriceRange> = [
    OutingPriceRangeEnum.LOW,
    OutingPriceRangeEnum.MEDIUM,
    OutingPriceRangeEnum.HIGH,
];
const REPEATED_SYMBOL = /^([€$£])\1*$/;

const joined = (parts: ReadonlyArray<string | null>, separator: string) =>
    parts.filter((part) => part !== null && part !== '').join(separator);

// « 39 Boulevard de Magenta, 75010 Paris », so that the area reads its postcode (R10).
const addressOf = (value: unknown): string | null => {
    if (!isJsonLdNode(value)) return jsonLdText(value);
    const locality = joined(
        [jsonLdText(value['postalCode']), jsonLdText(value['addressLocality'])],
        ' ',
    );
    const line = joined([jsonLdText(value['streetAddress']), locality], ', ');
    return line === '' ? null : line;
};

const countryCodeOf = (value: unknown): string | null =>
    isJsonLdNode(value) ? jsonLdText(value['name']) : jsonLdText(value);

// R4: « € » to « €€€ » (or $, £); more symbols are still the highest range, any other text is left for the partner.
export const priceRangeOf = (raw: string | null): OutingPriceRange | null => {
    const symbols = raw?.replace(/\s/g, '') ?? '';
    if (!REPEATED_SYMBOL.test(symbols)) return null;
    return (
        PRICE_RANGES[Math.min(symbols.length, PRICE_RANGES.length) - 1] ?? null
    );
};

// The first schema.org place the page declares in its JSON-LD, or null.
export const pagePlace = (html: string): PagePlace | null => {
    const place = pageJsonLdNode(html, PLACE_TYPES);
    if (place === null) return null;
    const address = place['address'];
    return {
        name: jsonLdText(place['name']),
        imageUrl: jsonLdImage(place['image']),
        address: addressOf(address),
        countryCode: isJsonLdNode(address)
            ? countryCodeOf(address['addressCountry'])
            : null,
        priceRange: priceRangeOf(jsonLdText(place['priceRange'])),
    };
};
