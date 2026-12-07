// « Y aller » (decision 0068): the address opened in the maps of the phone, Plans on an iPhone, Google Maps elsewhere.
export const APPLE_MAPS_SEARCH_URL = 'https://maps.apple.com/';
export const APPLE_MAPS_QUERY_PARAM = 'q';
export const GOOGLE_MAPS_SEARCH_URL = 'https://www.google.com/maps/search/';
export const GOOGLE_MAPS_QUERY_PARAMS = { api: '1' } as const;
export const GOOGLE_MAPS_QUERY_PARAM = 'query';

// The user agents of an iPhone, an iPad or an iPod, whatever the browser (all run on WebKit there).
export const APPLE_DEVICE_PATTERN = /iPhone|iPad|iPod/;
