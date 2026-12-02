import { z } from 'zod';
import { WebAddressSchema } from './web-address.zod';

// R3: the image « Remplir » found, kept by the author; the API downloads it and stores it (decision 0061).
export const SetWishPhotoFromLinkRequestSchema = z.object({
    imageUrl: WebAddressSchema,
});

export type SetWishPhotoFromLinkRequest = z.infer<
    typeof SetWishPhotoFromLinkRequestSchema
>;
