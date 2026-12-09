import { LocalStorageGroceryAisleFoldsStore } from './local-storage-grocery-aisle-folds.store';

const KEY = 'cocooning.groceries.folds.HOME';

describe('Feature: the folded aisles kept on this phone (R4)', () => {
    beforeEach(() => localStorage.clear());

    it('keeps one map per list and gives it back', () => {
        new LocalStorageGroceryAisleFoldsStore().write('HOME', { fresh: true });

        const store = new LocalStorageGroceryAisleFoldsStore();
        expect(store.read('HOME')).toEqual({ fresh: true });
        expect(store.read('MINE')).toEqual({});
    });

    it('gives the same map until the next write, and tells who listens', () => {
        const store = new LocalStorageGroceryAisleFoldsStore();
        const heard: string[] = [];
        const stop = store.subscribe(() => heard.push('write'));

        const first = store.read('HOME');
        expect(store.read('HOME')).toBe(first);
        store.write('HOME', { hygiene: false });
        stop();
        store.write('HOME', { hygiene: true });

        expect(heard).toEqual(['write']);
        expect(store.read('HOME')).toEqual({ hygiene: true });
    });

    it('opens with the default folds when the stored value is not a map of booleans', () => {
        localStorage.setItem(KEY, '{"fresh":"yes"}');
        expect(new LocalStorageGroceryAisleFoldsStore().read('HOME')).toEqual(
            {},
        );

        localStorage.setItem(KEY, 'not json');
        expect(new LocalStorageGroceryAisleFoldsStore().read('HOME')).toEqual(
            {},
        );
    });

    it('still folds for the page when the storage refuses', () => {
        const storage = Object.getOwnPropertyDescriptor(window, 'localStorage');
        Object.defineProperty(window, 'localStorage', {
            configurable: true,
            get: () => {
                throw new Error('SecurityError');
            },
        });
        const store = new LocalStorageGroceryAisleFoldsStore();

        expect(store.read('HOME')).toEqual({});
        store.write('HOME', { fresh: true });
        expect(store.read('HOME')).toEqual({ fresh: true });
        if (storage !== undefined) {
            Object.defineProperty(window, 'localStorage', storage);
        }
    });
});
