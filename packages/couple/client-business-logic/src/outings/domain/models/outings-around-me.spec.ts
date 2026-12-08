import { AN_OUTING } from '../../../testing/outings-fixtures';
import { sortOutingsAroundMe } from './outings-around-me';

const ME = { latitude: 48.8566, longitude: 2.3522 };

const outing = (
    name: string,
    latitude: number | null,
    longitude: number | null,
) => ({ ...AN_OUTING, outingId: name, name, latitude, longitude });

const FAR = outing('Far', 48.8584, 2.2945);
const NEAR = outing('Near', 48.853, 2.3499);
const NEAR_TWIN = outing('Near twin', 48.853, 2.3499);
const TYPED = outing('Typed by hand', null, null);
const OTHER_TYPED = outing('Other typed', null, null);

describe('Feature: « Autour de moi » (R16, R17)', () => {
    it('sorts the dates with a position from the nearest, each with its distance', () => {
        const { nearby } = sortOutingsAroundMe([FAR, NEAR], ME);
        expect(nearby.map(({ outing: { name } }) => name)).toEqual([
            'Near',
            'Far',
        ]);
        expect(nearby[0]?.distanceInMeters).toBeGreaterThan(0);
        expect(nearby[0]?.distanceInMeters).toBeLessThan(
            nearby[1]?.distanceInMeters ?? 0,
        );
    });

    it('keeps the order of the list for dates at the same distance', () => {
        const { nearby } = sortOutingsAroundMe([NEAR_TWIN, FAR, NEAR], ME);
        expect(nearby.map(({ outing: { name } }) => name)).toEqual([
            'Near twin',
            'Near',
            'Far',
        ]);
    });

    it('puts the dates without a position apart, in their usual order', () => {
        const sorted = sortOutingsAroundMe([OTHER_TYPED, FAR, TYPED, NEAR], ME);
        expect(sorted.nearby).toHaveLength(2);
        expect(sorted.withoutPosition).toEqual([OTHER_TYPED, TYPED]);
    });

    it('has nothing to sort in an empty view', () => {
        expect(sortOutingsAroundMe([], ME)).toEqual({
            nearby: [],
            withoutPosition: [],
        });
    });
});
