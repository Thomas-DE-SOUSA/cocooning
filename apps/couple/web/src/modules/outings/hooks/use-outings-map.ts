import type { GeoPoint } from '@cocooning/couple-client-business-logic/outings';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useRef } from 'react';
import type {
    OutingsMapPresentation,
    OutingsMapStyles,
} from '../view-models/outings-map.view-model';
import { myPositionMarker, outingPinMarker } from './outing-map-markers';
import { frameOutingsMap } from './outings-map-camera';
import { createOutingsMap } from './outings-map-setup';

type Options = {
    readonly styles: OutingsMapStyles;
    readonly presentation: OutingsMapPresentation;
    readonly position: GeoPoint | null;
    readonly myPositionLabel: string;
    readonly onSelect: (outingId: string | null) => void;
};

// R15 to R17: MapLibre lives with its element (a ref callback creates and removes it); the one effect keeps its pins,
// my position and its frame in step with the dates shown.
export function useOutingsMap({
    styles: { light, dark },
    presentation,
    position,
    myPositionLabel,
    onSelect,
}: Options) {
    const mapRef = useRef<MapLibreMap | null>(null);
    const containerRef = useCallback(
        (container: HTMLDivElement) => {
            const { map, dispose } = createOutingsMap(
                container,
                { light, dark },
                () => onSelect(null),
            );
            mapRef.current = map;
            return () => {
                mapRef.current = null;
                dispose();
            };
        },
        [light, dark, onSelect],
    );
    useEffect(() => {
        const map = mapRef.current;
        if (map === null) return;
        const markers = [
            ...presentation.pins.map((pin) => outingPinMarker(pin, onSelect)),
            ...(position === null
                ? []
                : [myPositionMarker(position, myPositionLabel)]),
        ];
        markers.forEach((marker) => marker.addTo(map));
        frameOutingsMap(map, presentation.bounds, position);
        return () => markers.forEach((marker) => marker.remove());
    }, [presentation, position, myPositionLabel, onSelect]);
    return containerRef;
}
