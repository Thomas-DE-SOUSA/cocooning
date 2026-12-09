import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { remainingGroceryProductCountOf } from '@cocooning/couple-client-business-logic/groceries';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_FRESH_GROCERY_AISLE,
    A_GROCERY_AISLE_LIST,
    A_HYGIENE_GROCERY_AISLE,
} from '@cocooning/couple-client-business-logic/testing';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    aGroceryAislesGateway,
    anApiRefusal,
    API,
    JSON_BODY,
    READ,
    SESSION_COOKIE,
} from './__tests__/groceries-gateway-test.context';

const AISLE_ID = A_HYGIENE_GROCERY_AISLE.aisleId;
const ORDER = [AISLE_ID, A_FRESH_GROCERY_AISLE.aisleId];
const SENT = { headers: { ...JSON_BODY, ...SESSION_COOKIE } };

describe('Feature: the PWA reaches the aisles of the couple (R8, R9)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('asks for the starter aisles and reorders them all', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_GROCERY_AISLE_LIST));
        await expect(aGroceryAislesGateway().createStarter()).resolves.toEqual(
            ok(A_GROCERY_AISLE_LIST),
        );
        await aGroceryAislesGateway().reorder({ aisleIds: ORDER });
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/grocery-aisles/starter`, method: 'POST', ...READ },
            {
                url: `${API}/grocery-aisles/order`,
                method: 'PUT',
                ...SENT,
                body: JSON.stringify({ aisleIds: ORDER }),
            },
        ]);
    });

    it('creates with a trimmed name, renames, deletes from a 204', async () => {
        fakeFetch.givenResponse(201, JSON.stringify(A_HYGIENE_GROCERY_AISLE));
        await expect(
            aGroceryAislesGateway().create({ name: ' Hygiène ' }),
        ).resolves.toEqual(ok(A_HYGIENE_GROCERY_AISLE));
        await aGroceryAislesGateway().rename(AISLE_ID, { name: 'Hygiène' });
        fakeFetch.givenResponse(204, '');
        await aGroceryAislesGateway().delete(AISLE_ID);
        const aisle = `${API}/grocery-aisles/${AISLE_ID}`;
        const body = JSON.stringify({ name: 'Hygiène' });
        expect(fakeFetch.calls).toEqual([
            { url: `${API}/grocery-aisles`, method: 'POST', ...SENT, body },
            { url: aisle, method: 'PUT', ...SENT, body },
            expect.objectContaining({ url: aisle, method: 'DELETE' }),
        ]);
    });

    it('returns an aisle that still holds products with their count (R8)', async () => {
        const code = GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_EMPTY;
        fakeFetch.givenResponse(
            409,
            anApiRefusal(409, code, { productCount: 4 }),
        );
        const result = await aGroceryAislesGateway().delete(AISLE_ID);
        expect(
            result.success === false &&
                remainingGroceryProductCountOf(result.error),
        ).toBe(4);
    });

    it('refuses an order with an aisle twice without calling the API', async () => {
        const result = await aGroceryAislesGateway().reorder({
            aisleIds: [AISLE_ID, AISLE_ID],
        });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });

    it('keeps no context from a body that is not an API refusal', async () => {
        fakeFetch.givenResponse(502, 'Bad gateway');
        const result = await aGroceryAislesGateway().createStarter();
        expect(result.success === false && result.error).toEqual({
            code: ApiErrorCodeEnum.UNKNOWN,
            message: 'HTTP 502',
            backendCode: null,
            context: null,
        });
    });

    it('keeps no context from a refusal that carries none', async () => {
        const code = GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_FOUND;
        fakeFetch.givenResponse(
            404,
            JSON.stringify({ status: 404, code, message: 'Refused' }),
        );
        const result = await aGroceryAislesGateway().delete(AISLE_ID);
        expect(result.success === false && result.error.context).toBeNull();
    });
});
