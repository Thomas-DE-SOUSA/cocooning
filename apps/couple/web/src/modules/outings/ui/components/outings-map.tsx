'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import type { GeoPoint } from '@cocooning/couple-client-business-logic/outings';
import { useOutingsMap } from '../../hooks/use-outings-map';
import type {
    OutingsMapPresentation,
    OutingsMapStyles,
} from '../../view-models/outings-map.view-model';

type Props = {
    readonly styles: OutingsMapStyles;
    readonly presentation: OutingsMapPresentation;
    readonly position: GeoPoint | null;
    readonly label: string;
    readonly myPositionLabel: string;
    readonly onSelect: (outingId: string | null) => void;
};

// R15: the MapLibre map of the dates of the view, pinched and dragged with the fingers. Loaded with its library only
// once the map is shown (lazy-outings-map.tsx).
export function OutingsMap({ label, ...options }: Props) {
    const containerRef = useOutingsMap(options);
    return (
        <div
            ref={containerRef}
            role="region"
            aria-label={label}
            className="absolute inset-0"
        />
    );
}
