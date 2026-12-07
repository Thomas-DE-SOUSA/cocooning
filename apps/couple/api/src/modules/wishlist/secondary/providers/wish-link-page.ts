import type { WishLinkPreview } from '@cocooning/couple-server-business-logic/wishlist';
import { pageMetaTags, pageTitle } from '../../../../web-reading';
import { numberOf, priceCentsOf } from './page-price';
import { pageProduct } from './page-product';

const absoluteUrl = (raw: string | null, base: URL): string | null => {
    if (raw === null) return null;
    try {
        return new URL(raw.trim(), base).href;
    } catch {
        // An image address that cannot be resolved is no image: the author adds a photo by hand.
        return null;
    }
};

const firstOf = (
    tags: ReadonlyMap<string, string>,
    keys: ReadonlyArray<string>,
): string | null =>
    keys.map((key) => tags.get(key)).find((value) => value !== undefined) ??
    null;

const metaPriceCents = (tags: ReadonlyMap<string, string>): number | null =>
    priceCentsOf(
        numberOf(firstOf(tags, ['product:price:amount', 'og:price:amount'])),
        firstOf(tags, ['product:price:currency', 'og:price:currency']),
    );

// R3, decision 0061: the schema.org Product of the page first, then its Open Graph tags, then its <title>; an image
// address is resolved against the address the page was read from, after its redirects.
export const readWishLinkPage = (
    html: string,
    pageUrl: URL,
): WishLinkPreview => {
    const product = pageProduct(html);
    const tags = pageMetaTags(html);
    return {
        title: product?.name ?? tags.get('og:title') ?? pageTitle(html) ?? null,
        imageUrl: absoluteUrl(
            product?.imageUrl ?? firstOf(tags, ['og:image', 'og:image:url']),
            pageUrl,
        ),
        priceCents: product?.priceCents ?? metaPriceCents(tags),
    };
};
