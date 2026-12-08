import type { GeoPoint } from '@cocooning/couple-client-business-logic/outings';

// R15: the map opens on Paris when no date of the view has a position.
export const OUTINGS_MAP_FALLBACK_CENTER: GeoPoint = {
    latitude: 48.8566,
    longitude: 2.3522,
};
export const OUTINGS_MAP_FALLBACK_ZOOM = 11;

// Room around the pins so none sits under the locate button or the card of a date.
export const OUTINGS_MAP_FIT_PADDING_PX = 56;
export const OUTINGS_MAP_MAX_FIT_ZOOM = 15;

// R16: close enough to see the streets around me.
export const OUTINGS_MAP_AROUND_ME_ZOOM = 13;
