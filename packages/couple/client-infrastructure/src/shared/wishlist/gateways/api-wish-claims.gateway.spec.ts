import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_PARTNER_WISH,
    A_WISH_CLAIM,
    A_WISH_CLAIM_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    API,
    JSON_BODY,
    SESSION_COOKIE,
    aWishlistGateway,
    anApiRefusal,
} from './__tests__/wishlist-gateway-test.context';
import { ApiWishClaimsGateway } from './api-wish-claims.gateway';

const WISH_ID = A_PARTNER_WISH.wishId;
const CLAIM_URL = `${API}/wishes/${WISH_ID}/claim`;
const aGateway = () => aWishlistGateway(ApiWishClaimsGateway);

describe('Feature: the PWA reaches « Je m’en occupe » through the API (R7, R8)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads « À offrir »', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_CLAIM_LIST));
        await expect(aGateway().listMine()).resolves.toEqual(
            ok(A_WISH_CLAIM_LIST),
        );
        expect(fakeFetch.calls[0]).toMatchObject({
            url: `${API}/wish-claims`,
            method: 'GET',
        });
    });

    it('claims, ticks « Acheté » and unclaims on the claim route', async () => {
        fakeFetch.givenResponse(201, JSON.stringify(A_WISH_CLAIM));
        await expect(aGateway().claim(WISH_ID)).resolves.toEqual(
            ok(A_WISH_CLAIM),
        );
        await aGateway().markPurchased(WISH_ID, { purchased: true });
        fakeFetch.givenResponse(204, '');
        await expect(aGateway().unclaim(WISH_ID)).resolves.toEqual(ok(null));
        expect(fakeFetch.calls).toEqual([
            expect.objectContaining({ url: CLAIM_URL, method: 'POST' }),
            {
                url: CLAIM_URL,
                method: 'PATCH',
                headers: { ...JSON_BODY, ...SESSION_COOKIE },
                body: JSON.stringify({ purchased: true }),
            },
            expect.objectContaining({ url: CLAIM_URL, method: 'DELETE' }),
        ]);
    });

    it('returns a wish already claimed with its backend code', async () => {
        const code = WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN;
        fakeFetch.givenResponse(409, anApiRefusal(409, code));
        await expect(aGateway().claim(WISH_ID)).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.CONFLICT,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('refuses a box that is not ticked or cleared without calling the API', async () => {
        const result = await aGateway().markPurchased(WISH_ID, {
            purchased: 'yes' as unknown as boolean,
        });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
