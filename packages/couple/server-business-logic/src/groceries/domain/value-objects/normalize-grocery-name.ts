const INNER_SPACES = /\s+/g;
const COMBINING_MARKS = /\p{M}/gu;

// R6: the name a partner typed, without capitals, accents, surrounding spaces or doubled inner spaces; two products
// of the couple never share it. The migration writes the same form for the starter products.
export const normalizeGroceryName = (raw: string): string =>
    raw
        .trim()
        .replace(INNER_SPACES, ' ')
        .normalize('NFD')
        .replace(COMBINING_MARKS, '')
        .toLowerCase();
