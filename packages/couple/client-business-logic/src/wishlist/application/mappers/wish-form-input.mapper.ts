import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import { toWishPriceText } from '../../domain/models/wish-price';
import type { WishFormInput } from '../schemas/wish-form.zod';

const textOf = (value: string | null): string => value ?? '';

// R5: the wish of the author, written back in the form for an edit.
export const toWishFormInput = (wish: WishResponse): WishFormInput => ({
    title: wish.title,
    price: toWishPriceText(wish.priceCents),
    size: textOf(wish.size),
    shoeSize: textOf(wish.shoeSize),
    color: textOf(wish.color),
    link: textOf(wish.link),
    note: textOf(wish.note),
    desireLevel: wish.desireLevel,
    labelId: wish.labelId,
});
