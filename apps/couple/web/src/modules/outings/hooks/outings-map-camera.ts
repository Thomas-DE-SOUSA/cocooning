import type {
    GeoPoint,
    OutingMapBounds,
} from '@cocooning/couple-client-business-logic/outings';
import type { Map as MapLibreMap } from 'maplibre-gl';
import {
    OUTINGS_MAP_AROUND_ME_ZOOM,
    OUTINGS_MAP_FALLBACK_CENTER,
    OUTINGS_MAP_FALLBACK_ZOOM,
    OUTINGS_MAP_FIT_PADDING_PX,
    OUTINGS_MAP_MAX_FIT_ZOOM,
} from '../data/outings-map-camera';
import { toLngLat } from './outing-map-markers';

// R15, R16: around me once the phone gave its position, otherwise every pin of the view, otherwise Paris.
export function frameOutingsMap(
    map: MapLibreMap,
    bounds: OutingMapBounds | null,
    position: GeoPoint | null,
): void {
    if (position !== null) {
        map.easeTo({
            center: toLngLat(position),
            zoom: Math.max(map.getZoom(), OUTINGS_MAP_AROUND_ME_ZOOM),
        });
        return;
    }
    if (bounds === null) {
        map.jumpTo({
            center: toLngLat(OUTINGS_MAP_FALLBACK_CENTER),
            zoom: OUTINGS_MAP_FALLBACK_ZOOM,
        });
        return;
    }
    map.fitBounds(
        [
            [bounds.west, bounds.south],
            [bounds.east, bounds.north],
        ],
        {
            padding: OUTINGS_MAP_FIT_PADDING_PX,
            maxZoom: OUTINGS_MAP_MAX_FIT_ZOOM,
            duration: 0,
        },
    );
}
