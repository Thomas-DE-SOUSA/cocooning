export const OutingDistanceUnitEnum = {
    METERS: 'METERS',
    KILOMETERS: 'KILOMETERS',
} as const;

export type OutingDistanceUnit =
    (typeof OutingDistanceUnitEnum)[keyof typeof OutingDistanceUnitEnum];

export type OutingDistance = {
    readonly unit: OutingDistanceUnit;
    readonly value: number;
};

const METERS_PER_KILOMETER = 1000;
const KILOMETER_TENTHS = 10;
export const OUTING_DISTANCE_METERS_STEP = 50;
export const OUTING_DISTANCE_WHOLE_KILOMETERS_FROM = 10;

const toKilometers = (meters: number): OutingDistance => {
    const kilometers = meters / METERS_PER_KILOMETER;
    const tenths = Math.round(kilometers * KILOMETER_TENTHS) / KILOMETER_TENTHS;
    return {
        unit: OutingDistanceUnitEnum.KILOMETERS,
        value:
            tenths < OUTING_DISTANCE_WHOLE_KILOMETERS_FROM
                ? tenths
                : Math.round(kilometers),
    };
};

// R16: how far a date is, for the web app to write « à 450 m », « à 1,2 km » or « à 12 km » in its locale: metres
// rounded to 50 under one kilometre, then kilometres with one decimal, then whole kilometres from ten.
export const formatDistance = (meters: number): OutingDistance => {
    const roundedMeters =
        Math.round(meters / OUTING_DISTANCE_METERS_STEP) *
        OUTING_DISTANCE_METERS_STEP;
    return roundedMeters < METERS_PER_KILOMETER
        ? { unit: OutingDistanceUnitEnum.METERS, value: roundedMeters }
        : toKilometers(meters);
};
