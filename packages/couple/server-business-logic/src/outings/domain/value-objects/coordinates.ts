const LATITUDE_LIMIT = 90;
const LONGITUDE_LIMIT = 180;

// A latitude or a longitude in degrees, as OpenStreetMap gives them (WGS 84).
export const isLatitude = (value: number): boolean =>
    Number.isFinite(value) && Math.abs(value) <= LATITUDE_LIMIT;

export const isLongitude = (value: number): boolean =>
    Number.isFinite(value) && Math.abs(value) <= LONGITUDE_LIMIT;
