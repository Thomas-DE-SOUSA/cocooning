import { WISH_PRICE_MAX_CENTS } from './wishlist-limits';

// Shared by the domain, the contract and the date form (contracts.md rule 11, decision 0069).
// R3 of outings: the name, the address, the cuisine, the link and the note of a date.
export const OUTING_NAME_MAX_LENGTH = 120;
export const OUTING_ADDRESS_MAX_LENGTH = 300;
export const OUTING_CUISINE_MAX_LENGTH = 40;
export const OUTING_LINK_MAX_LENGTH = 2000;
export const OUTING_NOTE_MAX_LENGTH = 2000;
// R4 of outings: a fixed price per person in euro cents, bounded like the price of a wish.
export const OUTING_FIXED_PRICE_MAX_CENTS = WISH_PRICE_MAX_CENTS;

// R12 of outings: the word of a memory.
export const OUTING_MEMORY_NOTE_MAX_LENGTH = 500;

// R7 of outings: the name of a date label, and the live labels of one couple, as in the agenda.
export const OUTING_LABEL_NAME_MAX_LENGTH = 30;
export const OUTING_LABEL_MAX_COUNT = 20;

// R9 of outings: the text of a place search, sent while typing (decision 0069).
export const OUTING_PLACE_QUERY_MIN_LENGTH = 2;
export const OUTING_PLACE_QUERY_MAX_LENGTH = 100;

// Decision 0069: the position of a date (WGS 84 degrees), from a place found, for the map of a later lot.
export const OUTING_LATITUDE_MAX_DEGREES = 90;
export const OUTING_LONGITUDE_MAX_DEGREES = 180;
