import { z } from 'zod';
import { WebAddressSchema } from './web-address.zod';

// « Remplir » (R3): the link the author pasted; nothing is saved.
export const PreviewWishLinkRequestSchema = z.object({
    url: WebAddressSchema,
});

export type PreviewWishLinkRequest = z.infer<
    typeof PreviewWishLinkRequestSchema
>;
