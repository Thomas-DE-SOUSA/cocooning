import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_PLACE_QUERY_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { OutingsTestApp } from './outings-test-app';
import { ALONE, PARTNER_A, PARTNER_B, refusal } from './outings-test-data';

const DA_MIMMO = {
    name: 'Da Mimmo',
    address: '39 Boulevard de Magenta, 75010 Paris',
    postcode: '75010',
    city: 'Paris',
    countryCode: 'FR',
    latitude: 48.8724276,
    longitude: 2.3592417,
    kind: 'restaurant',
};

describe('Feature: the places of OpenStreetMap in the search bar (R9)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    it('answers 200 with the places found, to both partners, asking Photon the trimmed text', async () => {
        outings.placeSearch.willFind([DA_MIMMO]);
        const expected = { status: 200, body: { items: [DA_MIMMO] } };
        expect(await outings.searchPlaces(PARTNER_A, ' da mimmo ')).toEqual(
            expected,
        );
        expect(await outings.searchPlaces(PARTNER_B, 'da mimmo')).toEqual(
            expected,
        );
        expect(outings.placeSearch.queries).toEqual(['da mimmo', 'da mimmo']);
    });

    it('answers 200 with no place when nothing matches', async () => {
        expect(await outings.searchPlaces(PARTNER_A, 'zzz')).toEqual({
            status: 200,
            body: { items: [] },
        });
    });

    it('answers 503 OUTING_PLACE_SEARCH_UNAVAILABLE when Photon fails', async () => {
        outings.placeSearch.failNextSearches();
        expect(await outings.searchPlaces(PARTNER_A, 'da mimmo')).toEqual(
            refusal(
                503,
                OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
                'Place search unavailable',
            ),
        );
    });

    it.each([
        ['a text too short', 'a'],
        ['a text too long', 'a'.repeat(OUTING_PLACE_QUERY_MAX_LENGTH + 1)],
    ])('refuses %s with 422, without asking Photon', async (_label, query) => {
        expect((await outings.searchPlaces(PARTNER_A, query)).status).toBe(422);
        expect(outings.placeSearch.queries).toEqual([]);
    });

    it('answers 404 to a partner without a formed couple, 401 without a session', async () => {
        expect(await outings.searchPlaces(ALONE, 'da mimmo')).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_COUPLE_NOT_PAIRED,
                'The dates need a formed couple',
            ),
        );
        expect(
            (
                await outings
                    .unauthenticated()
                    .get(`${ApiRouterEnum.OUTING_PLACE_SEARCH}?query=da`)
            ).status,
        ).toBe(401);
        expect(outings.placeSearch.queries).toEqual([]);
    });
});
