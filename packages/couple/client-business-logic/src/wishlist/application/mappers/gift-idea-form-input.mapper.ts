import type { GiftIdeaDetails } from '@cocooning/couple-contract/wishlist';
import { toWishPriceText } from '../../domain/models/wish-price';
import type { GiftIdeaFormInput } from '../schemas/gift-idea-form.zod';

const textOf = (value: string | null): string => value ?? '';

// R16: the card of an idea written back in the form for an edit; a wish adds its label to it.
export const toGiftIdeaFormInput = (
    card: GiftIdeaDetails,
): GiftIdeaFormInput => ({
    title: card.title,
    price: toWishPriceText(card.priceCents),
    size: textOf(card.size),
    shoeSize: textOf(card.shoeSize),
    color: textOf(card.color),
    link: textOf(card.link),
    note: textOf(card.note),
    desireLevel: card.desireLevel,
});
