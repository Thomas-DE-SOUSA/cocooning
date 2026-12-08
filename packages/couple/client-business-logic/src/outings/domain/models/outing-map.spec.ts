import { A_PRIVATE_OUTING, AN_OUTING } from '../../../testing/outings-fixtures';
import {
    mapBounds,
    OUTING_MAP_SINGLE_POINT_PADDING_DEGREES,
} from './outing-map-bounds';
import { toMapPoints } from './outing-map-points';
import { OutingListModeEnum } from './outing-list-mode';

const PADDING = OUTING_MAP_SINGLE_POINT_PADDING_DEGREES;

describe('Feature: the map of the dates (R15)', () => {
    it('shows a view as a list or as a map', () => {
        expect(OutingListModeEnum).toEqual({ LIST: 'LIST', MAP: 'MAP' });
    });

    it('makes a point of each date with a position, without the others', () => {
        expect(toMapPoints([AN_OUTING, A_PRIVATE_OUTING])).toEqual([
            {
                outingId: AN_OUTING.outingId,
                name: AN_OUTING.name,
                labelId: AN_OUTING.labelId,
                latitude: AN_OUTING.latitude,
                longitude: AN_OUTING.longitude,
            },
        ]);
    });

    it('has no box without a point', () => {
        expect(mapBounds([])).toBeNull();
    });

    it('fits the box to every point', () => {
        expect(
            mapBounds([
                { latitude: 48.85, longitude: 2.35 },
                { latitude: 48.88, longitude: 2.29 },
                { latitude: 48.86, longitude: 2.4 },
            ]),
        ).toEqual({ south: 48.85, west: 2.29, north: 48.88, east: 2.4 });
    });

    it('puts a small box around a lone place', () => {
        const place = { latitude: 48.8722, longitude: 2.3555 };
        expect(mapBounds([place, place])).toEqual({
            south: place.latitude - PADDING,
            west: place.longitude - PADDING,
            north: place.latitude + PADDING,
            east: place.longitude + PADDING,
        });
    });

    it('keeps the box of points on one line of latitude', () => {
        expect(
            mapBounds([
                { latitude: 48.85, longitude: 2.3 },
                { latitude: 48.85, longitude: 2.4 },
            ]),
        ).toEqual({ south: 48.85, west: 2.3, north: 48.85, east: 2.4 });
    });
});
