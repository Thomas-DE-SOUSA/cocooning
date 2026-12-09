import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import {
    A_GROCERY_AISLE_LIST,
    A_GROCERY_LIST_SUMMARY,
} from '@cocooning/couple-client-business-logic/testing';
import { ok } from '@cocooning/shared-kernel/utils';
import { resolveGroceriesEndpoints } from './endpoints/groceries.endpoints';
import { createGroceriesModule } from './groceries.module';

describe('Feature: the web app builds the groceries use cases', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the session only when a use case runs', async () => {
        const reads: string[] = [];
        const groceries = createGroceriesModule('http://api.test', 5000, () => {
            reads.push('session');
            return Promise.resolve('session-token-1');
        });
        expect(reads).toEqual([]);

        fakeFetch.givenResponse(200, JSON.stringify(A_GROCERY_LIST_SUMMARY));
        await expect(
            groceries.getGroceryListSummary.execute(),
        ).resolves.toEqual(ok(A_GROCERY_LIST_SUMMARY));

        expect(reads).toEqual(['session']);
    });

    it('builds the product and aisle use cases on the same session', async () => {
        const groceries = createGroceriesModule('http://api.test', 5000, () =>
            Promise.resolve('session-token-1'),
        );
        fakeFetch.givenResponse(204, '');
        await groceries.deleteGroceryProduct.execute('product-1');
        fakeFetch.givenResponse(200, JSON.stringify(A_GROCERY_AISLE_LIST));
        await groceries.createStarterGroceryAisles.execute();
        expect(fakeFetch.calls.map(({ url }) => url)).toEqual([
            'http://api.test/grocery-products/product-1',
            'http://api.test/grocery-aisles/starter',
        ]);
    });

    it('names the live stream of a list, relayed by the web app', () => {
        expect(resolveGroceriesEndpoints('http://api.test/').live('MINE')).toBe(
            'http://api.test/grocery-lists/MINE/live',
        );
    });
});
