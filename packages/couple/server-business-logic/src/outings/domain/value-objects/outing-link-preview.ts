import type { OutingPriceRange } from '@cocooning/couple-shared-kernel/enums';
import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_LINK_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';

// R6: what « Remplir » read on the page of the link; each value is null when the page does not give it.
export type OutingLinkPreview = {
    readonly name: string | null;
    readonly imageUrl: string | null;
    readonly address: string | null;
    readonly countryCode: string | null;
    readonly priceRange: OutingPriceRange | null;
};

const WEB_ADDRESS = /^https?:\/\//i;
const COUNTRY_CODE = /^[A-Za-z]{2}$/;

const oneLine = (raw: string | null): string =>
    raw?.replace(/\s+/g, ' ').trim() ?? '';

const nameOf = (raw: string | null): string | null => {
    const name = oneLine(raw);
    return name === '' ? null : name.slice(0, OUTING_NAME_MAX_LENGTH).trim();
};

const addressOf = (raw: string | null): string | null => {
    const address = oneLine(raw);
    return address === '' || address.length > OUTING_ADDRESS_MAX_LENGTH
        ? null
        : address;
};

const imageUrlOf = (raw: string | null): string | null =>
    raw !== null &&
    WEB_ADDRESS.test(raw) &&
    raw.length <= OUTING_LINK_MAX_LENGTH
        ? raw
        : null;

const countryCodeOf = (raw: string | null): string | null =>
    raw !== null && COUNTRY_CODE.test(raw) ? raw.toUpperCase() : null;

// R6: the date is prefilled with values its form accepts as they are (R3, R10); a value it would refuse is left out.
export const toOutingLinkPreview = (
    raw: OutingLinkPreview,
): OutingLinkPreview => ({
    name: nameOf(raw.name),
    imageUrl: imageUrlOf(raw.imageUrl),
    address: addressOf(raw.address),
    countryCode: countryCodeOf(raw.countryCode),
    priceRange: raw.priceRange,
});
