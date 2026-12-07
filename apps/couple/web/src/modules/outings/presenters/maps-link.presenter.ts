import {
    APPLE_DEVICE_PATTERN,
    APPLE_MAPS_QUERY_PARAM,
    APPLE_MAPS_SEARCH_URL,
    GOOGLE_MAPS_QUERY_PARAM,
    GOOGLE_MAPS_QUERY_PARAMS,
    GOOGLE_MAPS_SEARCH_URL,
} from '../data/maps-search-urls';

// « Y aller » (decision 0068): the address in Plans on an iPhone, in Google Maps elsewhere (Android, a computer).
export function presentMapsHref(address: string, userAgent: string): string {
    if (APPLE_DEVICE_PATTERN.test(userAgent)) {
        const query = new URLSearchParams({
            [APPLE_MAPS_QUERY_PARAM]: address,
        });
        return `${APPLE_MAPS_SEARCH_URL}?${query.toString()}`;
    }
    const query = new URLSearchParams({
        ...GOOGLE_MAPS_QUERY_PARAMS,
        [GOOGLE_MAPS_QUERY_PARAM]: address,
    });
    return `${GOOGLE_MAPS_SEARCH_URL}?${query.toString()}`;
}
