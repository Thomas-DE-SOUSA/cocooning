import type { CreateWishRequest } from '@cocooning/couple-contract/wishlist';
import type { WishForm } from '../schemas/wish-form.zod';

// R2, R5: the form goes whole to the API, at creation as at each edit; the price is already in cents.
export const toWishDetailsRequest = ({
    price,
    ...details
}: WishForm): CreateWishRequest => ({ ...details, priceCents: price });
