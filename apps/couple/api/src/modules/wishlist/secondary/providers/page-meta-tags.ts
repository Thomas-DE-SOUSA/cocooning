import { decodeHtmlEntities } from './html-entities';

const META_TAG = /<meta\b[^>]*>/gi;
const ATTRIBUTE = /([a-z_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
const TITLE_TAG = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i;

const attributesOf = (tag: string): ReadonlyMap<string, string> =>
    new Map(
        [...tag.matchAll(ATTRIBUTE)].map(
            ([, name, double, single, bare]): [string, string] => [
                (name ?? '').toLowerCase(),
                double ?? single ?? bare ?? '',
            ],
        ),
    );

// The meta tags of a page by their property or name (Open Graph, product:*), the first one winning, decoded.
export const pageMetaTags = (html: string): ReadonlyMap<string, string> => {
    const entries = [...html.matchAll(META_TAG)].flatMap(([tag]) => {
        const attributes = attributesOf(tag);
        const key = attributes.get('property') ?? attributes.get('name');
        const content = attributes.get('content');
        if (key === undefined || content === undefined) return [];
        return [[key.toLowerCase(), decodeHtmlEntities(content)] as const];
    });
    return new Map([...entries].reverse());
};

// The <title> of the page, when it has no og:title nor product name.
export const pageTitle = (html: string): string | null => {
    const title = TITLE_TAG.exec(html)?.[1];
    return title === undefined ? null : decodeHtmlEntities(title);
};
