import {
    type WishDetails,
    type WishDetailsInput,
    createWishDetails,
} from './wish-details';

// R14: the card of a wish without its label; the same value objects, the same bounds and refusals (decision 0067).
export type GiftIdeaDetailsInput = Omit<WishDetailsInput, 'labelId'>;

export type GiftIdeaDetails = Omit<WishDetails, 'labelId'>;

export const createGiftIdeaDetails = (
    input: GiftIdeaDetailsInput,
): GiftIdeaDetails => {
    const { title, price, size, shoeSize, color, link, note, desireLevel } =
        createWishDetails({ ...input, labelId: null });
    return { title, price, size, shoeSize, color, link, note, desireLevel };
};
