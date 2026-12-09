const INNER_SPACES = /\s+/g;
const COMBINING_MARKS = /\p{M}/gu;

// R6, the same reduced name as the API: without capitals, accents, surrounding spaces or doubled inner spaces.
export const normalizeGroceryName = (raw: string): string =>
    raw
        .trim()
        .replace(INNER_SPACES, ' ')
        .normalize('NFD')
        .replace(COMBINING_MARKS, '')
        .toLowerCase();
