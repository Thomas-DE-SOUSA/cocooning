import {
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// The body of every wish read, for both partners: the WishView of the use cases.
// claimedByMe says whether the reader claimed it; always false for the author (R7).
export const WishResponseSchema = z.object({
    wishId: z.string(),
    ownerId: z.string(),
    isOwner: z.boolean(),
    title: z.string(),
    priceCents: z.number().nullable(),
    size: z.string().nullable(),
    shoeSize: z.string().nullable(),
    color: z.string().nullable(),
    link: z.string().nullable(),
    note: z.string().nullable(),
    desireLevel: z.enum(Object.values(WishDesireLevelEnum)),
    labelId: z.string().nullable(),
    status: z.enum(Object.values(WishStatusEnum)),
    claimedByMe: z.boolean(),
    // The current photo, a new id at each change (R2); null without photo. Its bytes come from WISH_PHOTO_FILE_GET.
    photoId: z.string().nullable(),
    updatedAt: z.string(),
});

export type WishResponse = z.infer<typeof WishResponseSchema>;

// A whole list, in the order of R4, without pagination.
export const WishListResponseSchema = z.object({
    items: z.array(WishResponseSchema),
});

export type WishListResponse = z.infer<typeof WishListResponseSchema>;
