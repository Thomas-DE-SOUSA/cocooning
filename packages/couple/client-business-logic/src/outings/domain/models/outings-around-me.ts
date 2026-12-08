import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { distanceInMeters } from './geo-distance';
import { type GeoPoint, outingPositionOf } from './geo-point';

type Positioned = Pick<OutingResponse, 'latitude' | 'longitude'>;

export type OutingAroundMe<T> = {
    readonly outing: T;
    readonly distanceInMeters: number;
};

// R16: the dates with a position from the nearest, then those without one (« Sans adresse précise »).
export type OutingsAroundMe<T> = {
    readonly nearby: readonly OutingAroundMe<T>[];
    readonly withoutPosition: readonly T[];
};

const measure = <T extends Positioned>(
    outing: T,
    position: GeoPoint,
): OutingAroundMe<T> | null => {
    const outingPosition = outingPositionOf(outing);
    if (outingPosition === null) return null;
    return {
        outing,
        distanceInMeters: distanceInMeters(position, outingPosition),
    };
};

// R16, R17: sorted on the phone, the position never leaves it; dates at the same distance and dates without a
// position keep the order of the list.
export const sortOutingsAroundMe = <T extends Positioned>(
    outings: readonly T[],
    position: GeoPoint,
): OutingsAroundMe<T> => ({
    nearby: outings
        .map((outing) => measure(outing, position))
        .filter((measured): measured is OutingAroundMe<T> => measured !== null)
        .sort((one, other) => one.distanceInMeters - other.distanceInMeters),
    withoutPosition: outings.filter(
        (outing) => outingPositionOf(outing) === null,
    ),
});
