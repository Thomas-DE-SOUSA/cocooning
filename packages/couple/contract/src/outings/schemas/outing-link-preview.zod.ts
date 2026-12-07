import { OutingPriceRangeEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// What « Remplir » read on the page (R6); each value is null when the page does not give it.
export const OutingLinkPreviewResponseSchema = z.object({
    name: z.string().nullable(),
    imageUrl: z.string().nullable(),
    address: z.string().nullable(),
    countryCode: z.string().nullable(),
    priceRange: z.enum(Object.values(OutingPriceRangeEnum)).nullable(),
});

export type OutingLinkPreviewResponse = z.infer<
    typeof OutingLinkPreviewResponseSchema
>;
