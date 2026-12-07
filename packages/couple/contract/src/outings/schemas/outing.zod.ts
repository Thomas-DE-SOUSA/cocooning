import {
    OutingAreaKindEnum,
    OutingPriceRangeEnum,
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// R10: the area read from the address when it was written; null without a postcode or a country.
const OutingAreaResponseSchema = z.object({
    kind: z.enum(Object.values(OutingAreaKindEnum)),
    district: z.number().nullable(),
});

// R12: a memory, its day written YYYY-MM-DD; the most recent first. photoId changes with each new photo.
const OutingMemoryResponseSchema = z.object({
    outingMemoryId: z.string(),
    day: z.string(),
    note: z.string().nullable(),
    photoId: z.string().nullable(),
});

// The body of every date read: the OutingView of the use cases, the same for both partners.
export const OutingResponseSchema = z.object({
    outingId: z.string(),
    ownerId: z.string(),
    isOwner: z.boolean(),
    name: z.string(),
    labelId: z.string(),
    address: z.string().nullable(),
    countryCode: z.string().nullable(),
    area: OutingAreaResponseSchema.nullable(),
    priceRange: z.enum(Object.values(OutingPriceRangeEnum)).nullable(),
    fixedPriceCents: z.number().nullable(),
    cuisine: z.string().nullable(),
    link: z.string().nullable(),
    note: z.string().nullable(),
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    // A new id at each new photo, so that the screen reads the new bytes; the storage key never leaves the API.
    photoId: z.string().nullable(),
    visibility: z.enum(Object.values(OutingVisibilityEnum)),
    status: z.enum(Object.values(OutingStatusEnum)),
    memories: z.array(OutingMemoryResponseSchema),
    updatedAt: z.string(),
});

export type OutingResponse = z.infer<typeof OutingResponseSchema>;

// A whole list, without pagination (decision 0069).
export const OutingListResponseSchema = z.object({
    items: z.array(OutingResponseSchema),
});

export type OutingListResponse = z.infer<typeof OutingListResponseSchema>;
