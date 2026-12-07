import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { isPlaceSearchUnavailable } from '@cocooning/couple-client-business-logic/outings';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { A_PLACE_SUGGESTION_LIST } from '@cocooning/couple-client-business-logic/testing';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    ACCEPT,
    anApiRefusal,
    anOutingPhotosGateway,
    API,
    SESSION_COOKIE,
} from './__tests__/outings-gateway-test.context';
import { ApiOutingPlacesGateway } from './api-outing-places.gateway';

const aGateway = () => anOutingPhotosGateway(ApiOutingPlacesGateway);

describe('Feature: the PWA searches places on OpenStreetMap (R9)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('sends the trimmed search in the query string, with the session', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_PLACE_SUGGESTION_LIST));
        await expect(
            aGateway().search({ query: ' comptoir paris ' }),
        ).resolves.toEqual(ok(A_PLACE_SUGGESTION_LIST));
        expect(fakeFetch.calls).toEqual([
            {
                url: `${API}/outing-places?query=comptoir+paris`,
                method: 'GET',
                headers: { ...ACCEPT, ...SESSION_COOKIE },
                body: null,
            },
        ]);
    });

    it('returns Photon down as a refusal the screen recognises', async () => {
        const code = OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE;
        fakeFetch.givenResponse(503, anApiRefusal(503, code));
        const result = await aGateway().search({ query: 'comptoir' });
        expect(result.success).toBe(false);
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.UNKNOWN,
        );
        expect(
            result.success === false && isPlaceSearchUnavailable(result.error),
        ).toBe(true);
    });

    it('refuses a search too short without calling the API', async () => {
        const result = await aGateway().search({ query: 'c' });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
