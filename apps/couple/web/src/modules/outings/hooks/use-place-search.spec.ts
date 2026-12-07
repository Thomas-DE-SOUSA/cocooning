import { A_PLACE_SUGGESTION } from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import { PLACE_SEARCH_DEBOUNCE_MS } from '../data/place-search-delay';
import { FakePlaceSearchGateway } from '../gateways/fake/fake-place-search.gateway';
import { usePlaceSearch } from './use-place-search';

const renderSearch = (gateway: FakePlaceSearchGateway, query: string) =>
    renderHook(({ typed }) => usePlaceSearch(gateway, typed), {
        initialProps: { typed: query },
    });

const pause = () =>
    act(async () => {
        await jest.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS);
    });

describe('Feature: the places found while typing (R9)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('asks nothing for an empty search', () => {
        const gateway = new FakePlaceSearchGateway();

        const { result } = renderSearch(gateway, '');

        expect(result.current).toEqual({ status: 'IDLE' });
        expect(gateway.queries).toEqual([]);
    });

    it('asks once the partner stops typing, for the last search only', async () => {
        const gateway = new FakePlaceSearchGateway();
        gateway.givenPlaces([A_PLACE_SUGGESTION]);
        const { result, rerender } = renderSearch(gateway, 'comp');

        rerender({ typed: 'comptoir' });
        expect(result.current).toEqual({ status: 'SEARCHING' });
        await pause();

        expect(gateway.queries).toEqual(['comptoir']);
        expect(result.current).toEqual({
            status: 'FOUND',
            places: [A_PLACE_SUGGESTION],
        });
    });

    it('hides the places when Photon is down (503)', async () => {
        const gateway = new FakePlaceSearchGateway();
        gateway.givenRefusal({
            code: ApiErrorCodeEnum.UNKNOWN,
            message: 'Unavailable',
            backendCode: 'OUTING_PLACE_SEARCH_UNAVAILABLE',
        });
        const { result } = renderSearch(gateway, 'comptoir');

        await pause();

        expect(result.current).toEqual({ status: 'UNAVAILABLE' });
    });
});
