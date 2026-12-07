import { z } from 'zod';

const LATITUDE_LIMIT = 90;
const LONGITUDE_LIMIT = 180;
// Photon answers at most 50 features; a short list is all the search bar shows.
const RESULT_LIMIT_MAX = 50;

// R9, decision 0069: the places of OpenStreetMap through Photon, its address, the bound in time of one search, the
// number of places asked, the User-Agent sent, and the point the results are biased towards (Paris).
export const outingsEnvSchema = z.object({
    PLACE_SEARCH_PHOTON_URL: z.url({ protocol: /^https?$/ }),
    PLACE_SEARCH_TIMEOUT_MS: z.coerce.number().int().positive(),
    PLACE_SEARCH_RESULT_LIMIT: z.coerce
        .number()
        .int()
        .positive()
        .max(RESULT_LIMIT_MAX),
    PLACE_SEARCH_USER_AGENT: z.string().trim().min(1),
    PLACE_SEARCH_BIAS_LATITUDE: z.coerce
        .number()
        .min(-LATITUDE_LIMIT)
        .max(LATITUDE_LIMIT),
    PLACE_SEARCH_BIAS_LONGITUDE: z.coerce
        .number()
        .min(-LONGITUDE_LIMIT)
        .max(LONGITUDE_LIMIT),
});

export type OutingsEnv = z.infer<typeof outingsEnvSchema>;
