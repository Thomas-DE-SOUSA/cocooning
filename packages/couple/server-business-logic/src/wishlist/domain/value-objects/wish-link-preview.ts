import {
    WISH_LINK_MAX_LENGTH,
    WISH_PRICE_MAX_CENTS,
    WISH_TITLE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';

// R3: what « Remplir » read on the page of the link; each value is null when the page does not give it.
export type WishLinkPreview = {
    readonly title: string | null;
    readonly imageUrl: string | null;
    readonly priceCents: number | null;
};

const WEB_ADDRESS = /^https?:\/\//i;

const titleOf = (raw: string | null): string | null => {
    const title = raw?.replace(/\s+/g, ' ').trim() ?? '';
    return title === '' ? null : title.slice(0, WISH_TITLE_MAX_LENGTH).trim();
};

const imageUrlOf = (raw: string | null): string | null =>
    raw !== null && WEB_ADDRESS.test(raw) && raw.length <= WISH_LINK_MAX_LENGTH
        ? raw
        : null;

const priceCentsOf = (raw: number | null): number | null =>
    raw !== null &&
    Number.isInteger(raw) &&
    raw >= 0 &&
    raw <= WISH_PRICE_MAX_CENTS
        ? raw
        : null;

// R3: the card is prefilled with values the wish form accepts as they are (R2); a value it would refuse is left out.
export const toWishLinkPreview = (raw: WishLinkPreview): WishLinkPreview => ({
    title: titleOf(raw.title),
    imageUrl: imageUrlOf(raw.imageUrl),
    priceCents: priceCentsOf(raw.priceCents),
});
