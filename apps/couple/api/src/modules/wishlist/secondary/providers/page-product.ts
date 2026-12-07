import {
    isJsonLdNode,
    jsonLdImage,
    jsonLdText,
    pageJsonLdNode,
} from '../../../../web-reading';
import { numberOf, priceCentsOf } from './page-price';

export type PageProduct = {
    readonly name: string | null;
    readonly imageUrl: string | null;
    readonly priceCents: number | null;
};

const PRODUCT_TYPES: ReadonlyArray<string> = ['Product'];

// An Offer, a list of them or an AggregateOffer; only a price in euros fills the card (R2).
const offerPriceCents = (value: unknown): number | null => {
    if (Array.isArray(value)) return offerPriceCents(value[0]);
    if (!isJsonLdNode(value)) return null;
    const specification = isJsonLdNode(value['priceSpecification'])
        ? value['priceSpecification']
        : {};
    const amount = numberOf(
        value['price'] ?? value['lowPrice'] ?? specification['price'],
    );
    const currency = value['priceCurrency'] ?? specification['priceCurrency'];
    return priceCentsOf(amount, typeof currency === 'string' ? currency : null);
};

// The first schema.org Product the page declares in its JSON-LD, or null.
export const pageProduct = (html: string): PageProduct | null => {
    const product = pageJsonLdNode(html, PRODUCT_TYPES);
    if (product === null) return null;
    return {
        name: jsonLdText(product['name']),
        imageUrl: jsonLdImage(product['image']),
        priceCents: offerPriceCents(product['offers']),
    };
};
