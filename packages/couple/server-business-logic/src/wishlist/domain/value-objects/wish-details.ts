import type { WishDesireLevel } from '@cocooning/couple-shared-kernel/enums';
import { WishLink } from './wish-link.vo';
import { WishNote } from './wish-note.vo';
import { WishPrice } from './wish-price.vo';
import { toWishShortDetail } from './wish-short-detail';
import { WishTitle } from './wish-title.vo';

// What the author types in the wish form, before validation.
export type WishDetailsInput = {
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: WishDesireLevel;
    readonly labelId: string | null;
};

export type WishDetails = {
    readonly title: WishTitle;
    readonly price: WishPrice | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: WishLink | null;
    readonly note: WishNote | null;
    readonly desireLevel: WishDesireLevel;
    readonly labelId: string | null;
};

// R2, R4: the same checks at creation and at each edit; the use case checks that the label is the couple's (R6).
export const createWishDetails = (input: WishDetailsInput): WishDetails => ({
    title: WishTitle.create(input.title),
    price: WishPrice.create(input.priceCents),
    size: toWishShortDetail(input.size, 'size'),
    shoeSize: toWishShortDetail(input.shoeSize, 'shoeSize'),
    color: toWishShortDetail(input.color, 'color'),
    link: WishLink.create(input.link),
    note: WishNote.create(input.note),
    desireLevel: input.desireLevel,
    labelId: input.labelId,
});
