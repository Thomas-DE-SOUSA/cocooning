// Shared by the domain, the contract and the wish form (contracts.md rule 11, decision 0061).
// R2 of wishlist: the title, the short details (size, shoe size, colour), the link and the note.
export const WISH_TITLE_MAX_LENGTH = 120;
export const WISH_DETAIL_MAX_LENGTH = 40;
export const WISH_LINK_MAX_LENGTH = 2000;
export const WISH_NOTE_MAX_LENGTH = 2000;
// A price in euro cents, at most one million euros: it fits a 32-bit integer column.
export const WISH_PRICE_MAX_CENTS = 100_000_000;

// R6 of wishlist: the name of a wish label, and the live labels of one couple, as in the agenda.
export const WISH_LABEL_NAME_MAX_LENGTH = 30;
export const WISH_LABEL_MAX_COUNT = 20;
