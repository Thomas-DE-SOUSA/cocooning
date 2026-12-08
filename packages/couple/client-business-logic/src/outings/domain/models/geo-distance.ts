import type { GeoPoint } from './geo-point';

export const EARTH_RADIUS_METERS = 6_371_000;

const DEGREES_IN_HALF_TURN = 180;

const toRadians = (degrees: number): number =>
    (degrees * Math.PI) / DEGREES_IN_HALF_TURN;

const haversineOf = (from: GeoPoint, to: GeoPoint): number => {
    const latitudeDelta = toRadians(to.latitude - from.latitude);
    const longitudeDelta = toRadians(to.longitude - from.longitude);
    return (
        Math.sin(latitudeDelta / 2) ** 2 +
        Math.cos(toRadians(from.latitude)) *
            Math.cos(toRadians(to.latitude)) *
            Math.sin(longitudeDelta / 2) ** 2
    );
};

// R16: the distance as the crow flies, the Earth taken as a sphere (haversine formula); the minimum guards the
// square root against rounding just above 1 for two opposite points.
export const distanceInMeters = (from: GeoPoint, to: GeoPoint): number =>
    2 *
    EARTH_RADIUS_METERS *
    Math.asin(Math.min(1, Math.sqrt(haversineOf(from, to))));
