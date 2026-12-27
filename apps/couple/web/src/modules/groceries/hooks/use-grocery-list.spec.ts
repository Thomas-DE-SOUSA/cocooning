import { A_PARTNER_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import { fail } from '@cocooning/shared-kernel/utils';
import { act, renderHook } from '@testing-library/react';
import { FakeGroceryListGateway } from '../gateways/fake/fake-grocery-list.gateway';
import {
    type GroceryFailureFollowUp,
    GroceryFailureFollowUpEnum,
} from '../view-models/grocery-command.view-model';
import { useGroceryList } from './use-grocery-list';

const GONE = {
    code: ApiErrorCodeEnum.NOT_FOUND,
    message: 'Gone',
    backendCode: 'GROCERY_PRODUCT_NOT_FOUND',
    context: null,
};

const missingOf = (list: GroceryListResponse, productId: string) =>
    list.aisles
        .flatMap(({ products }) => products)
        .find((product) => product.productId === productId)?.missing;

function renderList(
    gateway: FakeGroceryListGateway,
    followUp: GroceryFailureFollowUp = GroceryFailureFollowUpEnum.NONE,
) {
    const gestures: string[] = [];
    const failures: string[] = [];
    const view = renderHook(() =>
        useGroceryList({
            gateway,
            kind: 'PARTNER',
            initial: A_PARTNER_GROCERY_LIST,
            onGesture: (productId) => gestures.push(productId),
            onToggleFailed: (missing, error) => {
                failures.push(`${String(missing)} ${error.code}`);
                return followUp;
            },
        }),
    );
    return { ...view, gestures, failures };
}

describe('Feature: a product toggled at once, then answered by the API (R2)', () => {
    it("shows « on l'a » before the API answers, and keeps it once accepted", async () => {
        const gateway = new FakeGroceryListGateway();
        gateway.holdToggles();
        const { result, gestures } = renderList(gateway);

        let toggling: Promise<void> = Promise.resolve();
        act(() => {
            toggling = result.current.setMissing('p-lait', false);
        });
        expect(missingOf(result.current.list, 'p-lait')).toBe(false);
        await act(async () => {
            gateway.answerToggle();
            await toggling;
        });

        expect(gateway.calls).toEqual(['unmark PARTNER p-lait']);
        expect(gestures).toEqual(['p-lait']);
        expect(missingOf(result.current.list, 'p-lait')).toBe(false);
    });

    it('puts a refused gesture back, says so and reads the list again when told to', async () => {
        const gateway = new FakeGroceryListGateway();
        gateway.givenRefusal(GONE);
        const { result, failures } = renderList(
            gateway,
            GroceryFailureFollowUpEnum.REFRESH,
        );

        await act(() => result.current.setMissing('p-gel', true));

        expect(missingOf(result.current.list, 'p-gel')).toBe(false);
        expect(failures).toEqual(['true NOT_FOUND']);
        expect(gateway.calls).toEqual(['mark PARTNER p-gel', 'read PARTNER']);
    });

    it('keeps only the last of two quick touches on a product', async () => {
        const gateway = new FakeGroceryListGateway();
        gateway.holdToggles();
        const { result } = renderList(gateway);

        let first: Promise<void> = Promise.resolve();
        let second: Promise<void> = Promise.resolve();
        act(() => {
            first = result.current.setMissing('p-beurre', true);
        });
        act(() => {
            second = result.current.setMissing('p-beurre', false);
        });
        await act(async () => {
            gateway.answerToggle();
            await first;
        });
        expect(missingOf(result.current.list, 'p-beurre')).toBe(false);
        await act(async () => {
            gateway.answerToggle(fail(GONE));
            await second;
        });

        expect(missingOf(result.current.list, 'p-beurre')).toBe(false);
    });

    it('reads the list again without reloading the page', async () => {
        const gateway = new FakeGroceryListGateway();
        gateway.givenList({ ...A_PARTNER_GROCERY_LIST, aisles: [] });
        const { result } = renderList(gateway);

        await act(() => result.current.reread());

        expect(result.current.list.aisles).toEqual([]);
    });
});
