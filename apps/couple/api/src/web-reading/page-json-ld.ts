const JSON_LD_BLOCKS =
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi;

export type JsonLdNode = Readonly<Record<string, unknown>>;

export const isJsonLdNode = (value: unknown): value is JsonLdNode =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isOfType = (node: JsonLdNode, types: ReadonlyArray<string>): boolean => {
    const type = node['@type'];
    const declared = Array.isArray(type) ? type : [type];
    return declared.some(
        (value) => typeof value === 'string' && types.includes(value),
    );
};

const nodeIn = (
    value: unknown,
    types: ReadonlyArray<string>,
): JsonLdNode | null => {
    if (Array.isArray(value)) {
        return (
            value
                .map((item) => nodeIn(item, types))
                .find((found) => found !== null) ?? null
        );
    }
    if (!isJsonLdNode(value)) return null;
    if (isOfType(value, types)) return value;
    return nodeIn(value['@graph'], types);
};

const parsed = (json: string): unknown => {
    try {
        return JSON.parse(json);
    } catch {
        // A malformed block is a page without structured data: the Open Graph tags may still fill the card.
        return null;
    }
};

// The first schema.org node of one of these types the page declares in its JSON-LD, in a list or a @graph, or null.
export const pageJsonLdNode = (
    html: string,
    types: ReadonlyArray<string>,
): JsonLdNode | null => {
    for (const [, json] of html.matchAll(JSON_LD_BLOCKS)) {
        const node = nodeIn(parsed(json ?? ''), types);
        if (node !== null) return node;
    }
    return null;
};

export const jsonLdText = (value: unknown): string | null =>
    typeof value === 'string' && value.trim() !== '' ? value : null;

// schema.org gives an image as an address, a list of them or an ImageObject.
export const jsonLdImage = (value: unknown): string | null => {
    if (Array.isArray(value)) return jsonLdImage(value[0]);
    if (isJsonLdNode(value)) return jsonLdText(value['url']);
    return jsonLdText(value);
};
