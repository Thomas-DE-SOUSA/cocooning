import {
    OUTING_LATITUDE_MAX_DEGREES,
    OUTING_LONGITUDE_MAX_DEGREES,
} from '@cocooning/couple-shared-kernel/limits';

// A latitude or a longitude in degrees, as OpenStreetMap gives them (WGS 84).
export const isLatitude = (value: number): boolean =>
    Number.isFinite(value) && Math.abs(value) <= OUTING_LATITUDE_MAX_DEGREES;

export const isLongitude = (value: number): boolean =>
    Number.isFinite(value) && Math.abs(value) <= OUTING_LONGITUDE_MAX_DEGREES;
