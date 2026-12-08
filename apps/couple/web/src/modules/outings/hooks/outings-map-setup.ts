import {
    AttributionControl,
    Map as MapLibreMap,
    type MapMouseEvent,
    setWorkerUrl,
} from 'maplibre-gl';
import {
    type ColorScheme,
    ColorSchemeEnum,
} from '@/shared/application/theme/color-scheme';
import {
    readColorScheme,
    watchColorScheme,
} from '@/shared/application/theme/effective-color-scheme';
import {
    OUTINGS_MAP_FALLBACK_CENTER,
    OUTINGS_MAP_FALLBACK_ZOOM,
} from '../data/outings-map-camera';
import type { OutingsMapStyles } from '../view-models/outings-map.view-model';
import { isOutingPinTap, toLngLat } from './outing-map-markers';

// MapLibre finds its worker next to its own file, which webpack moves: the bundler emits the worker and gives its URL.
const WORKER_URL = new URL(
    'maplibre-gl/dist/maplibre-gl-worker.mjs',
    import.meta.url,
).href;

// Decision 0071: the light or dark style of OpenFreeMap, following the theme of the phone (decision 0072), the OpenStreetMap credit
// always shown; no rotation nor tilt, a map for two fingers. A touch outside a pin closes the card of a date.
export function createOutingsMap(
    container: HTMLElement,
    styles: OutingsMapStyles,
    onBackgroundTap: () => void,
): { readonly map: MapLibreMap; readonly dispose: () => void } {
    setWorkerUrl(WORKER_URL);
    const styleOf = (colorScheme: ColorScheme) =>
        colorScheme === ColorSchemeEnum.DARK ? styles.dark : styles.light;
    const map = new MapLibreMap({
        container,
        style: styleOf(readColorScheme()),
        center: toLngLat(OUTINGS_MAP_FALLBACK_CENTER),
        zoom: OUTINGS_MAP_FALLBACK_ZOOM,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new AttributionControl({ compact: false }), 'bottom-left');
    const stopWatchingColorScheme = watchColorScheme((colorScheme) =>
        map.setStyle(styleOf(colorScheme)),
    );
    map.on('click', (event: MapMouseEvent) => {
        if (!isOutingPinTap(event.originalEvent)) onBackgroundTap();
    });
    const dispose = () => {
        stopWatchingColorScheme();
        map.remove();
    };
    return { map, dispose };
}
