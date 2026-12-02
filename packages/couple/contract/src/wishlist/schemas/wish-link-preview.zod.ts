import { z } from 'zod';

// What « Remplir » read on the page (R3); each value is null when the page does not give it.
export const WishLinkPreviewResponseSchema = z.object({
    title: z.string().nullable(),
    imageUrl: z.string().nullable(),
    priceCents: z.number().nullable(),
});

export type WishLinkPreviewResponse = z.infer<
    typeof WishLinkPreviewResponseSchema
>;
