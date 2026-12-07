const COMBINING_MARKS = /[̀-ͯ]/g;
const SEARCH_LOCALE = 'fr';

// R9: a text compared without case nor accents (« Étretat » finds « etretat »).
export const toOutingSearchText = (text: string): string =>
    text
        .normalize('NFD')
        .replace(COMBINING_MARKS, '')
        .toLocaleLowerCase(SEARCH_LOCALE)
        .trim();

// R11: two cuisines typed apart (« Italien », « italien ») are the same filter.
export const isSameOutingText = (one: string, other: string): boolean =>
    toOutingSearchText(one) === toOutingSearchText(other);
