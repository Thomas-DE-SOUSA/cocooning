import type { CreateGiftIdeaRequest } from '@cocooning/couple-contract/wishlist';
import type { GiftIdeaForm } from '../schemas/gift-idea-form.zod';

// R14, R16: the form goes whole to the API, at creation as at each edit; the price is already in cents.
export const toGiftIdeaDetailsRequest = ({
    price,
    ...details
}: GiftIdeaForm): CreateGiftIdeaRequest => ({ ...details, priceCents: price });
