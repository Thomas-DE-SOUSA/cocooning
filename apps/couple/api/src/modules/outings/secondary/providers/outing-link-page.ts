import type { OutingLinkPreview } from '@cocooning/couple-server-business-logic/outings';
import { pageMetaTags, pageTitle } from '../../../../web-reading';
import { pagePlace } from './page-place';

const firstOf = (
    tags: ReadonlyMap<string, string>,
    keys: ReadonlyArray<string>,
): string | null =>
    keys.map((key) => tags.get(key)).find((value) => value !== undefined) ??
    null;

const absoluteUrl = (raw: string | null, base: URL): string | null => {
    if (raw === null) return null;
    try {
        return new URL(raw.trim(), base).href;
    } catch {
        // An image address that cannot be resolved is no image: the partner adds a photo by hand.
        return null;
    }
};

// The Open Graph business tags of a place, when it has no JSON-LD address.
const metaAddress = (tags: ReadonlyMap<string, string>): string | null => {
    const parts = [
        firstOf(tags, ['business:contact_data:street_address']),
        [
            firstOf(tags, ['business:contact_data:postal_code']),
            firstOf(tags, ['business:contact_data:locality']),
        ]
            .filter((part) => part !== null)
            .join(' '),
    ].filter((part) => part !== null && part !== '');
    return parts.length === 0 ? null : parts.join(', ');
};

// R6, decision 0069: the schema.org place of the page first, then its Open Graph tags, then its <title>; an image
// address is resolved against the address the page was read from, after its redirects.
export const readOutingLinkPage = (
    html: string,
    pageUrl: URL,
): OutingLinkPreview => {
    const place = pagePlace(html);
    const tags = pageMetaTags(html);
    return {
        name: place?.name ?? tags.get('og:title') ?? pageTitle(html) ?? null,
        imageUrl: absoluteUrl(
            place?.imageUrl ?? firstOf(tags, ['og:image', 'og:image:url']),
            pageUrl,
        ),
        address: place?.address ?? metaAddress(tags),
        countryCode: place?.countryCode ?? null,
        priceRange: place?.priceRange ?? null,
    };
};
