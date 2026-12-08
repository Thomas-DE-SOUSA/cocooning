import type { GeoPoint } from './geo-point';

export type OutingMapBounds = {
    readonly south: number;
    readonly west: number;
    readonly north: number;
    readonly east: number;
};

// About 500 m around a lone date, so the map does not zoom in to the street.
export const OUTING_MAP_SINGLE_POINT_PADDING_DEGREES = 0.005;

const boundsAround = ({ latitude, longitude }: GeoPoint): OutingMapBounds => ({
    south: latitude - OUTING_MAP_SINGLE_POINT_PADDING_DEGREES,
    west: longitude - OUTING_MAP_SINGLE_POINT_PADDING_DEGREES,
    north: latitude + OUTING_MAP_SINGLE_POINT_PADDING_DEGREES,
    east: longitude + OUTING_MAP_SINGLE_POINT_PADDING_DEGREES,
});

const isSinglePlace = ({ south, west, north, east }: OutingMapBounds) =>
    south === north && west === east;

// R15: the box the map fits to show every point; no point, no box. Dates on both sides of the antimeridian are not
// handled: the couple's dates are in Paris and France.
export const mapBounds = (
    points: readonly GeoPoint[],
): OutingMapBounds | null => {
    if (points.length === 0) return null;
    const latitudes = points.map(({ latitude }) => latitude);
    const longitudes = points.map(({ longitude }) => longitude);
    const bounds = {
        south: Math.min(...latitudes),
        west: Math.min(...longitudes),
        north: Math.max(...latitudes),
        east: Math.max(...longitudes),
    };
    return isSinglePlace(bounds)
        ? boundsAround({ latitude: bounds.south, longitude: bounds.west })
        : bounds;
};
