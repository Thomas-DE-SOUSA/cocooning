import { DA_MIMMO_CARD } from '../ui/views/__tests__/outing-cards';
import {
    presentDistanceFromMe,
    presentOutingDistance,
} from './outing-distance.presenter';

describe('Feature: the distance of a date, written in French (R16)', () => {
    it.each([
        [437, { unit: 'METERS', value: '450' }],
        [1_234, { unit: 'KILOMETERS', value: '1,2' }],
        [12_345, { unit: 'KILOMETERS', value: '12' }],
    ])('writes %d m as %o', (meters, expected) => {
        expect(presentOutingDistance(meters)).toEqual(expected);
    });

    it('says nothing without my position or without the position of the date', () => {
        const me = { latitude: 48.87, longitude: 2.35 };

        expect(presentDistanceFromMe(DA_MIMMO_CARD, null)).toBeNull();
        expect(
            presentDistanceFromMe(
                { ...DA_MIMMO_CARD, latitude: null, longitude: null },
                me,
            ),
        ).toBeNull();
        expect(presentDistanceFromMe(DA_MIMMO_CARD, me)).toEqual({
            unit: 'METERS',
            value: '600',
        });
    });
});
