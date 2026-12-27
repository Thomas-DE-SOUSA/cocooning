import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { takenGroceryProductIdOf } from '@cocooning/couple-client-business-logic/groceries';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { A_GROCERY_PRODUCT } from '@cocooning/couple-client-business-logic/testing';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    aGroceryProductsGateway,
    anApiRefusal,
    API,
    JSON_BODY,
    SESSION_COOKIE,
} from './__tests__/groceries-gateway-test.context';

const { productId: PRODUCT_ID, aisleId: AISLE_ID } = A_GROCERY_PRODUCT;
const EGGS = { name: 'Œufs', aisleId: AISLE_ID };
const SENT = { headers: { ...JSON_BODY, ...SESSION_COOKIE } };

describe('Feature: the PWA reaches the products of the couple (R6, R7)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('creates with a trimmed name, edits name and aisle together, deletes from a 204', async () => {
        fakeFetch.givenResponse(201, JSON.stringify(A_GROCERY_PRODUCT));
        await expect(
            aGroceryProductsGateway().create({
                ...EGGS,
                name: ' Œufs ',
                missingIn: 'PARTNER',
            }),
        ).resolves.toEqual(ok(A_GROCERY_PRODUCT));
        await aGroceryProductsGateway().edit(PRODUCT_ID, EGGS);
        fakeFetch.givenResponse(204, '');
        await expect(
            aGroceryProductsGateway().delete(PRODUCT_ID),
        ).resolves.toEqual(ok(null));
        const product = `${API}/grocery-products/${PRODUCT_ID}`;
        expect(fakeFetch.calls).toEqual([
            {
                url: `${API}/grocery-products`,
                method: 'POST',
                ...SENT,
                body: JSON.stringify({ ...EGGS, missingIn: 'PARTNER' }),
            },
            {
                url: product,
                method: 'PUT',
                ...SENT,
                body: JSON.stringify(EGGS),
            },
            expect.objectContaining({ url: product, method: 'DELETE' }),
        ]);
    });

    it('returns a name already taken with the product that has it (R6)', async () => {
        const code = GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_TAKEN;
        fakeFetch.givenResponse(
            409,
            anApiRefusal(409, code, { productId: PRODUCT_ID }),
        );
        const result = await aGroceryProductsGateway().create({
            ...EGGS,
            missingIn: null,
        });
        expect(result).toEqual(
            fail({
                code: ApiErrorCodeEnum.CONFLICT,
                message: 'Refused',
                backendCode: code,
                context: { productId: PRODUCT_ID },
            }),
        );
        expect(
            result.success === false && takenGroceryProductIdOf(result.error),
        ).toBe(PRODUCT_ID);
    });

    it('refuses a product without an aisle without calling the API', async () => {
        const result = await aGroceryProductsGateway().edit(PRODUCT_ID, {
            name: 'Œufs',
            aisleId: '',
        });
        expect(result.success === false && result.error).toEqual({
            code: ApiErrorCodeEnum.VALIDATION_ERROR,
            message: 'Grocery product request does not match its contract',
            backendCode: null,
            context: null,
        });
        expect(fakeFetch.calls).toEqual([]);
    });
});
