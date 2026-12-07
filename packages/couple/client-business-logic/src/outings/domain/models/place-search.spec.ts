import { OUTING_PLACE_QUERY_MIN_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { A_PLACE_SUGGESTION } from '../../../testing/outing-places-fixtures';
import { toPlaceFormFields } from './place-form-fields';
import { isPlaceSearchQuery, isPlaceSearchUnavailable } from './place-search';

const anError = (backendCode: string | null) => ({
    code: ApiErrorCodeEnum.UNKNOWN,
    message: 'Refused',
    backendCode,
});

describe('Feature: the places found on OpenStreetMap (R9)', () => {
    it('asks OpenStreetMap from OUTING_PLACE_QUERY_MIN_LENGTH signs, spaces aside', () => {
        const shortest = 'a'.repeat(OUTING_PLACE_QUERY_MIN_LENGTH);
        expect(isPlaceSearchQuery(shortest)).toBe(true);
        expect(isPlaceSearchQuery(` ${shortest.slice(1)} `)).toBe(false);
    });

    it('tells Photon down from another refusal', () => {
        expect(
            isPlaceSearchUnavailable(
                anError('OUTING_PLACE_SEARCH_UNAVAILABLE'),
            ),
        ).toBe(true);
        expect(isPlaceSearchUnavailable(anError(null))).toBe(false);
    });

    it('fills the new date with the name, the address line with its postcode, the country and the position', () => {
        expect(toPlaceFormFields(A_PLACE_SUGGESTION)).toEqual({
            name: 'Le Comptoir Général',
            address: '80 quai de Jemmapes, 75010 Paris',
            countryCode: 'FR',
            latitude: 48.8714,
            longitude: 2.3653,
        });
    });

    it.each([
        [{ address: null }, '75010 Paris'],
        [{ postcode: null }, '80 quai de Jemmapes, Paris'],
        [{ address: null, postcode: null, city: null }, ''],
    ])(
        'writes the address line from what the place gives (%p)',
        (change, address) => {
            expect(
                toPlaceFormFields({ ...A_PLACE_SUGGESTION, ...change }).address,
            ).toBe(address);
        },
    );

    it('cuts a name too long to the bound of the form', () => {
        const name = 'a'.repeat(500);
        expect(
            toPlaceFormFields({ ...A_PLACE_SUGGESTION, name }).name.length,
        ).toBeLessThan(name.length);
    });
});
