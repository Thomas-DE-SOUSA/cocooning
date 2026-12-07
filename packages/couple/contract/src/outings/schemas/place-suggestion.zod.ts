import { z } from 'zod';

// R9: a place found on OpenStreetMap, to prefill a new date; kind is its OpenStreetMap value (restaurant, bar…).
const PlaceSuggestionResponseSchema = z.object({
    name: z.string(),
    address: z.string().nullable(),
    postcode: z.string().nullable(),
    city: z.string().nullable(),
    countryCode: z.string().nullable(),
    latitude: z.number(),
    longitude: z.number(),
    kind: z.string().nullable(),
});

export type PlaceSuggestionResponse = z.infer<
    typeof PlaceSuggestionResponseSchema
>;

// A short list, the closest to the search first, without pagination.
export const PlaceSuggestionListResponseSchema = z.object({
    items: z.array(PlaceSuggestionResponseSchema),
});

export type PlaceSuggestionListResponse = z.infer<
    typeof PlaceSuggestionListResponseSchema
>;
