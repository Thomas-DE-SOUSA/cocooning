import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_WISH_LABEL,
    A_WISH_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { createCoupleHttpConfig } from '../../couple-http-config';
import { resolveWishLabelsEndpoints } from '../endpoints/wish-labels.endpoints';
import {
    ACCEPT,
    API,
    JSON_BODY,
    SESSION_COOKIE,
    anApiRefusal,
} from './__tests__/wishlist-gateway-test.context';
import { ApiWishLabelsGateway } from './api-wish-labels.gateway';

const LABEL_ID = A_WISH_LABEL.wishLabelId;
const SPORT = { name: 'Sport', color: LabelColorEnum.ROSE };

const aGateway = () =>
    new ApiWishLabelsGateway(
        resolveWishLabelsEndpoints(API),
        createCoupleHttpConfig(5000),
        () => Promise.resolve('session-token-1'),
    );

describe('Feature: the PWA reaches the wish labels of the couple (R6)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('lists the labels with the session cookie', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_LABEL_LIST));
        await expect(aGateway().list()).resolves.toEqual(ok(A_WISH_LABEL_LIST));
        expect(fakeFetch.calls).toEqual([
            {
                url: `${API}/wish-labels`,
                method: 'GET',
                headers: { ...ACCEPT, ...SESSION_COOKIE },
                body: null,
            },
        ]);
    });

    it('creates with a trimmed name, edits name and colour together, deletes from a 204', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_LABEL));
        await aGateway().create({ ...SPORT, name: ' Sport ' });
        await aGateway().edit(LABEL_ID, SPORT);
        fakeFetch.givenResponse(204, '');
        await expect(aGateway().delete(LABEL_ID)).resolves.toEqual(ok(null));
        const sent = {
            headers: { ...JSON_BODY, ...SESSION_COOKIE },
            body: JSON.stringify(SPORT),
        };
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/wish-labels`, method: 'POST', ...sent },
            { url: `${API}/wish-labels/${LABEL_ID}`, method: 'PATCH', ...sent },
            expect.objectContaining({
                url: `${API}/wish-labels/${LABEL_ID}`,
                method: 'DELETE',
            }),
        ]);
    });

    it('returns the label past the limit with its backend code', async () => {
        const code = WishlistExceptionCodeEnum.WISH_LABEL_LIMIT_REACHED;
        fakeFetch.givenResponse(409, anApiRefusal(409, code));
        await expect(aGateway().create(SPORT)).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.CONFLICT,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('refuses an empty name without calling the API', async () => {
        const result = await aGateway().create({ ...SPORT, name: ' ' });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
