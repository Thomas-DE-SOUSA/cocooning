import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { WishFormInput } from '../schemas/wish-form.zod';
import { toGiftIdeaFormInput } from './gift-idea-form-input.mapper';

// R5: the wish of the author, written back in the form for an edit.
export const toWishFormInput = (wish: WishResponse): WishFormInput => ({
    ...toGiftIdeaFormInput(wish),
    labelId: wish.labelId,
});
