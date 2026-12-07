import {
    OUTING_PLACE_QUERY_MAX_LENGTH,
    OUTING_PLACE_QUERY_MIN_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R9: what the partner types in the search bar, sent after a short pause; the places come from Photon (decision 0069).
export const PlaceSearchQueryRequestSchema = z.object({
    query: z
        .string()
        .trim()
        .min(OUTING_PLACE_QUERY_MIN_LENGTH)
        .max(OUTING_PLACE_QUERY_MAX_LENGTH),
});

export type PlaceSearchQueryRequest = z.infer<
    typeof PlaceSearchQueryRequestSchema
>;
