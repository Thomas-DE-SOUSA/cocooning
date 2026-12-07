import { z } from 'zod';
import { OutingWebAddressSchema } from './outing-web-address.zod';

// « Remplir » (R6): the link the partner pasted; nothing is saved.
export const PreviewOutingLinkRequestSchema = z.object({
    url: OutingWebAddressSchema,
});

export type PreviewOutingLinkRequest = z.infer<
    typeof PreviewOutingLinkRequestSchema
>;
