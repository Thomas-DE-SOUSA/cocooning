import { z } from 'zod';
import { OutingWebAddressSchema } from './outing-web-address.zod';

// R6: the image « Remplir » found, kept by the partner; the API downloads it and stores it (decision 0069).
export const SetOutingPhotoFromLinkRequestSchema = z.object({
    imageUrl: OutingWebAddressSchema,
});

export type SetOutingPhotoFromLinkRequest = z.infer<
    typeof SetOutingPhotoFromLinkRequestSchema
>;
