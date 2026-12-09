import {
    A_FRESH_GROCERY_AISLE,
    A_GROCERY_PRODUCT,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { act, renderHook } from '@testing-library/react';
import { FakeGroceryCatalogGateway } from '../gateways/fake/fake-grocery-catalog.gateway';
import { GroceryFailureFollowUpEnum } from '../view-models/grocery-command.view-model';
import { useGroceryGestures } from './use-grocery-gestures';
import { useNewGroceryProduct } from './use-new-grocery-product';

const FORM = {
    name: 'Déodorant',
    aisleId: A_FRESH_GROCERY_AISLE.aisleId,
    missing: true,
};

function renderNewProduct(catalog: FakeGroceryCatalogGateway) {
    const created: string[] = [];
    const reported: string[] = [];
    const view = renderHook(() => {
        const gestures = useGroceryGestures();
        return {
            gestures,
            ...useNewGroceryProduct({
                catalog,
                kind: 'MINE',
                gestures,
                report: (command, error) => {
                    reported.push(`${command} ${error.code}`);
                    return GroceryFailureFollowUpEnum.NONE;
                },
                onCreated: () => created.push('created'),
            }),
        };
    });
    return { ...view, created, reported };
}

describe('Feature: a new product typed in a list (R6)', () => {
    it('creates it in its aisle, missing in the list it was typed in, as a gesture of this phone', async () => {
        const catalog = new FakeGroceryCatalogGateway();
        const { result, created } = renderNewProduct(catalog);

        await act(() => result.current.create(FORM));

        expect(catalog.calls).toEqual([
            { operation: 'createProduct', args: [FORM, 'MINE'] },
        ]);
        expect(created).toEqual(['created']);
        expect(
            result.current.gestures
                .viewer()
                .ownProductIds.has(A_GROCERY_PRODUCT.productId),
        ).toBe(true);
    });

    it('offers the product that already has the name, without a toast', async () => {
        const catalog = new FakeGroceryCatalogGateway();
        catalog.givenRefusal({
            code: ApiErrorCodeEnum.CONFLICT,
            message: 'Taken',
            backendCode: 'GROCERY_PRODUCT_NAME_TAKEN',
            context: { productId: 'p-deodorant' },
        });
        const { result, created, reported } = renderNewProduct(catalog);

        await act(() => result.current.create(FORM));

        expect(result.current.taken).toEqual({
            productId: 'p-deodorant',
            name: 'Déodorant',
        });
        expect(created).toEqual([]);
        expect(reported).toEqual([]);
    });

    it('says any other refusal', async () => {
        const catalog = new FakeGroceryCatalogGateway();
        catalog.givenRefusal({
            code: ApiErrorCodeEnum.NETWORK_ERROR,
            message: 'Unreachable',
            backendCode: null,
            context: null,
        });
        const { result, reported } = renderNewProduct(catalog);

        await act(() => result.current.create(FORM));

        expect(reported).toEqual(['CREATE_PRODUCT NETWORK_ERROR']);
        expect(result.current.taken).toBeNull();
    });
});
