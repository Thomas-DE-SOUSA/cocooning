const NAMED: Readonly<Record<string, string>> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00a0',
    euro: '€',
};

const ENTITY = /&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi;

const codePointOf = (match: string, digits: string, radix: number): string => {
    const codePoint = Number.parseInt(digits, radix);
    return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
};

const decodeOne = (match: string, body: string): string => {
    const lower = body.toLowerCase();
    if (lower.startsWith('#x')) return codePointOf(match, lower.slice(2), 16);
    if (lower.startsWith('#')) return codePointOf(match, lower.slice(1), 10);
    return NAMED[lower] ?? match;
};

// The entities a shop writes in the content of a meta tag (« Baskets &amp; chaussettes », « &#233; »).
export const decodeHtmlEntities = (text: string): string =>
    text.replace(ENTITY, decodeOne);
