import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// The body of every read of a gift idea, for its author only (R13): the GiftIdeaView of the use cases.
// The card of a wish without label nor claim, plus « Je vais l'offrir » (planned) and « Acheté » (purchased).
export const GiftIdeaResponseSchema = z.object({
    giftIdeaId: z.string(),
    title: z.string(),
    priceCents: z.number().nullable(),
    size: z.string().nullable(),
    shoeSize: z.string().nullable(),
    color: z.string().nullable(),
    link: z.string().nullable(),
    note: z.string().nullable(),
    desireLevel: z.enum(Object.values(WishDesireLevelEnum)),
    planned: z.boolean(),
    purchased: z.boolean(),
    // The current photo, a new id at each change; null without photo. Its bytes come from GIFT_IDEA_PHOTO_FILE_GET.
    photoId: z.string().nullable(),
    updatedAt: z.string(),
});

export type GiftIdeaResponse = z.infer<typeof GiftIdeaResponseSchema>;

// « Mes idées », whole, without pagination: the ideas not planned first, then by desire level, the newest first.
export const GiftIdeaListResponseSchema = z.object({
    items: z.array(GiftIdeaResponseSchema),
});

export type GiftIdeaListResponse = z.infer<typeof GiftIdeaListResponseSchema>;
