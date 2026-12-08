import type { OutingResponse } from '@cocooning/couple-contract/outings';
import {
    OUTING_LATITUDE_MAX_DEGREES,
    OUTING_LONGITUDE_MAX_DEGREES,
} from '@cocooning/couple-shared-kernel/limits';

export type GeoPoint = {
    readonly latitude: number;
    readonly longitude: number;
};

type Positioned = Pick<OutingResponse, 'latitude' | 'longitude'>;

const isWithin = (degrees: number, maxDegrees: number): boolean =>
    Number.isFinite(degrees) && Math.abs(degrees) <= maxDegrees;

// R17: a position read by the web app from the phone, kept only when both coordinates are real degrees.
export const toGeoPoint = (
    latitude: number,
    longitude: number,
): GeoPoint | null =>
    isWithin(latitude, OUTING_LATITUDE_MAX_DEGREES) &&
    isWithin(longitude, OUTING_LONGITUDE_MAX_DEGREES)
        ? { latitude, longitude }
        : null;

// R15: a date typed by hand whose address was not found has no position.
export const outingPositionOf = ({
    latitude,
    longitude,
}: Positioned): GeoPoint | null =>
    latitude === null || longitude === null ? null : { latitude, longitude };
