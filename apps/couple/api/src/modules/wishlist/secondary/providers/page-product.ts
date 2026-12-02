import { numberOf, priceCentsOf } from './page-price';

const JSON_LD_BLOCKS =
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi;

export type PageProduct = {
    readonly name: string | null;
    readonly imageUrl: string | null;
    readonly priceCents: number | null;
};

type Node = Readonly<Record<string, unknown>>;

const isNode = (value: unknown): value is Node =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isProduct = (node: Node): boolean => {
    const type = node['@type'];
    return Array.isArray(type) ? type.includes('Product') : type === 'Product';
};

const textOf = (value: unknown): string | null =>
    typeof value === 'string' && value.trim() !== '' ? value : null;

// schema.org gives an image as an address, a list of them or an ImageObject.
const imageOf = (value: unknown): string | null => {
    if (Array.isArray(value)) return imageOf(value[0]);
    if (isNode(value)) return textOf(value['url']);
    return textOf(value);
};

// An Offer, a list of them or an AggregateOffer; only a price in euros fills the card (R2).
const offerPriceCents = (value: unknown): number | null => {
    if (Array.isArray(value)) return offerPriceCents(value[0]);
    if (!isNode(value)) return null;
    const specification = isNode(value['priceSpecification'])
        ? value['priceSpecification']
        : {};
    const amount = numberOf(
        value['price'] ?? value['lowPrice'] ?? specification['price'],
    );
    const currency = value['priceCurrency'] ?? specification['priceCurrency'];
    return priceCentsOf(amount, typeof currency === 'string' ? currency : null);
};

const productIn = (value: unknown): Node | null => {
    if (Array.isArray(value)) {
        return value.map(productIn).find((found) => found !== null) ?? null;
    }
    if (!isNode(value)) return null;
    if (isProduct(value)) return value;
    return productIn(value['@graph']);
};

const parsed = (json: string): unknown => {
    try {
        return JSON.parse(json);
    } catch {
        // A malformed block is a page without product data: the Open Graph tags may still fill the card.
        return null;
    }
};

// The first schema.org Product the page declares in its JSON-LD, or null.
export const pageProduct = (html: string): PageProduct | null => {
    for (const [, json] of html.matchAll(JSON_LD_BLOCKS)) {
        const product = productIn(parsed(json ?? ''));
        if (product === null) continue;
        return {
            name: textOf(product['name']),
            imageUrl: imageOf(product['image']),
            priceCents: offerPriceCents(product['offers']),
        };
    }
    return null;
};
