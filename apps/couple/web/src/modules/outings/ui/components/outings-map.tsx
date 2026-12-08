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
// once the map is shown (lazy-outings-map.tsx). MapLibre's stylesheet sets `position: relative` on its own element,
// which would beat `absolute inset-0` and leave it zero pixels high: the frame is a wrapper, the map fills it.
export function OutingsMap({ label, ...options }: Props) {
    const containerRef = useOutingsMap(options);
    return (
        <div
            role="region"
            aria-label={label}
            className="absolute inset-0"
        >
            <div
                ref={containerRef}
                className="h-full w-full"
            />
        </div>
    );
}
