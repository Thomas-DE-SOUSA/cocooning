import { distanceInMeters, EARTH_RADIUS_METERS } from './geo-distance';
import { outingPositionOf, toGeoPoint } from './geo-point';

const EIFFEL_TOWER = { latitude: 48.8584, longitude: 2.2945 };
const NOTRE_DAME = { latitude: 48.853, longitude: 2.3499 };
const PARIS = { latitude: 48.8566, longitude: 2.3522 };
const LONDON = { latitude: 51.5074, longitude: -0.1278 };

describe('Feature: the distance as the crow flies (R16)', () => {
    it('is nothing between a place and itself', () => {
        expect(distanceInMeters(PARIS, PARIS)).toBe(0);
    });

    it('measures one degree along a meridian', () => {
        expect(
            distanceInMeters(
                { latitude: 0, longitude: 0 },
                { latitude: 1, longitude: 0 },
            ),
        ).toBeCloseTo((EARTH_RADIUS_METERS * Math.PI) / 180, 3);
    });

    it('measures the Eiffel Tower to Notre-Dame within a few metres', () => {
        expect(
            Math.abs(distanceInMeters(EIFFEL_TOWER, NOTRE_DAME) - 4097),
        ).toBeLessThan(5);
    });

    it('measures Paris to London the same both ways', () => {
        const there = distanceInMeters(PARIS, LONDON);
        expect(Math.abs(there - 343_556)).toBeLessThan(5);
        expect(distanceInMeters(LONDON, PARIS)).toBeCloseTo(there, 6);
    });

    it('measures two opposite points as half a great circle', () => {
        expect(
            distanceInMeters(
                { latitude: 0, longitude: 0 },
                { latitude: 0, longitude: 180 },
            ),
        ).toBeCloseTo(EARTH_RADIUS_METERS * Math.PI, 3);
    });
});

describe('Feature: a position read from the phone (R17)', () => {
    it.each([
        [48.8566, 2.3522],
        [90, 180],
        [-90, -180],
    ])('keeps %p, %p', (latitude, longitude) => {
        expect(toGeoPoint(latitude, longitude)).toEqual({
            latitude,
            longitude,
        });
    });

    it.each([
        [90.1, 0],
        [0, -180.1],
        [Number.NaN, 0],
        [0, Number.POSITIVE_INFINITY],
    ])('refuses %p, %p', (latitude, longitude) => {
        expect(toGeoPoint(latitude, longitude)).toBeNull();
    });
});

describe('Feature: the position of a date (R15)', () => {
    it('is its two coordinates', () => {
        expect(outingPositionOf(PARIS)).toEqual(PARIS);
    });

    it.each([
        [null, null],
        [48.8566, null],
        [null, 2.3522],
    ])('is none for %p, %p', (latitude, longitude) => {
        expect(outingPositionOf({ latitude, longitude })).toBeNull();
    });
});
