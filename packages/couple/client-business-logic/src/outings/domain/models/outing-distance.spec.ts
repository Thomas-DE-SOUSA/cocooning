import { formatDistance, OutingDistanceUnitEnum } from './outing-distance';

const { METERS, KILOMETERS } = OutingDistanceUnitEnum;

describe('Feature: how far a date is (R16)', () => {
    it('has one unit per way of writing a distance', () => {
        expect(OutingDistanceUnitEnum).toEqual({
            METERS: 'METERS',
            KILOMETERS: 'KILOMETERS',
        });
    });

    it.each([
        [0, METERS, 0],
        [20, METERS, 0],
        [30, METERS, 50],
        [449, METERS, 450],
        [974, METERS, 950],
        [975, KILOMETERS, 1],
        [1000, KILOMETERS, 1],
        [1234, KILOMETERS, 1.2],
        [1250, KILOMETERS, 1.3],
        [9940, KILOMETERS, 9.9],
        [9950, KILOMETERS, 10],
        [12_400, KILOMETERS, 12],
        [343_556, KILOMETERS, 344],
    ])('writes %p m as %p %p', (meters, unit, value) => {
        expect(formatDistance(meters)).toEqual({ unit, value });
    });
});
