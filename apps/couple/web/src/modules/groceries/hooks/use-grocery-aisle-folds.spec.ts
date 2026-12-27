import { act, renderHook } from '@testing-library/react';
import { FakeGroceryAisleFoldsStore } from '../gateways/fake/fake-grocery-aisle-folds.store';
import { useGroceryAisleFolds } from './use-grocery-aisle-folds';

const ALL_THERE = { aisleId: 'hygiene', missingCount: 0 };

describe('Feature: folding an aisle by touching its title (R4)', () => {
    it('starts from what this phone kept for the list', () => {
        const store = new FakeGroceryAisleFoldsStore();
        store.write('MINE', { hygiene: false });

        const { result } = renderHook(() =>
            useGroceryAisleFolds(store, 'MINE'),
        );

        expect(result.current.folds).toEqual({ hygiene: false });
    });

    it('keeps each touch on this phone, for this list only', () => {
        const store = new FakeGroceryAisleFoldsStore();
        const { result } = renderHook(() =>
            useGroceryAisleFolds(store, 'PARTNER'),
        );

        act(() => result.current.toggle(ALL_THERE));

        expect(result.current.folds).toEqual({ hygiene: false });
        expect(store.read('PARTNER')).toEqual({ hygiene: false });
        expect(store.read('MINE')).toEqual({});
    });
});
