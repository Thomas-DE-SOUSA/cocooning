import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_GROCERY_LIST_SUMMARY,
    A_GROCERY_PRODUCT,
    A_PARTNER_GROCERY_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    aGroceryListsGateway,
    anApiRefusal,
    API,
    READ,
} from './__tests__/groceries-gateway-test.context';

const { MINE, PARTNER } = GroceryListKindEnum;
const PRODUCT_ID = A_GROCERY_PRODUCT.productId;

describe('Feature: the PWA reaches the grocery lists (R1 to R3)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the two cards and one list with the session cookie', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_GROCERY_LIST_SUMMARY));
        await expect(aGroceryListsGateway().summary()).resolves.toEqual(
            ok(A_GROCERY_LIST_SUMMARY),
        );
        fakeFetch.givenResponse(200, JSON.stringify(A_PARTNER_GROCERY_LIST));
        await expect(aGroceryListsGateway().get(PARTNER)).resolves.toEqual(
            ok(A_PARTNER_GROCERY_LIST),
        );
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/grocery-lists`, method: 'GET', ...READ },
            { url: `${API}/grocery-lists/PARTNER`, method: 'GET', ...READ },
        ]);
    });

    it('marks a product missing in PUT and struck through in DELETE, from a 204', async () => {
        fakeFetch.givenResponse(204, '');
        await expect(
            aGroceryListsGateway().markMissing(MINE, PRODUCT_ID),
        ).resolves.toEqual(ok(null));
        await aGroceryListsGateway().unmarkMissing(MINE, PRODUCT_ID);
        const url = `${API}/grocery-lists/MINE/missing/${PRODUCT_ID}`;
        expect(fakeFetch.calls).toEqual([
            { url, method: 'PUT', ...READ },
            { url, method: 'DELETE', ...READ },
        ]);
    });

    it('returns an unknown product with its backend code and no context', async () => {
        const code = GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NOT_FOUND;
        fakeFetch.givenResponse(404, anApiRefusal(404, code));
        await expect(
            aGroceryListsGateway().markMissing(PARTNER, PRODUCT_ID),
        ).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.NOT_FOUND,
                message: 'Refused',
                backendCode: code,
                context: null,
            }),
        );
    });

    it('refuses a list outside its contract', async () => {
        fakeFetch.givenResponse(200, JSON.stringify({ kind: PARTNER }));
        const result = await aGroceryListsGateway().get(PARTNER);
        expect(result.success === false && result.error).toEqual({
            code: ApiErrorCodeEnum.INVALID_RESPONSE,
            message: 'Response does not match its contract',
            backendCode: null,
            context: null,
        });
    });

    it('calls nothing without a session', async () => {
        await expect(aGroceryListsGateway(null).summary()).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.UNAUTHORIZED,
                message: 'No session to forward',
                backendCode:
                    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
                context: null,
            }),
        );
        expect(fakeFetch.calls).toEqual([]);
    });

    it('returns a network failure without context', async () => {
        fakeFetch.givenNetworkFailure('offline');
        const result = await aGroceryListsGateway().summary();
        expect(result.success === false && result.error).toEqual(
            expect.objectContaining({
                code: ApiErrorCodeEnum.NETWORK_ERROR,
                context: null,
            }),
        );
    });
});
