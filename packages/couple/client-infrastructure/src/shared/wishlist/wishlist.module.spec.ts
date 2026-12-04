import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import {
    A_GIFT_IDEA_LIST,
    A_WISH_CLAIM_LIST,
    A_WISH_LABEL_LIST,
    A_WISH_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { ok } from '@cocooning/shared-kernel/utils';
import { createWishlistModule } from './wishlist.module';

describe('Feature: the web app builds the wishlist use cases', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('reads the session only when a use case runs', async () => {
        const reads: string[] = [];
        const wishlist = createWishlistModule('http://api.test', 5000, () => {
            reads.push('session');
            return Promise.resolve('session-token-1');
        });
        expect(reads).toEqual([]);

        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_LIST));
        await wishlist.listMyWishes.execute();

        expect(reads).toEqual(['session']);
    });

    it('builds the claim and label use cases on the same session', async () => {
        const wishlist = createWishlistModule('http://api.test', 5000, () =>
            Promise.resolve('session-token-1'),
        );
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_CLAIM_LIST));
        await expect(wishlist.listMyWishClaims.execute()).resolves.toEqual(
            ok(A_WISH_CLAIM_LIST),
        );
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_LABEL_LIST));
        await expect(wishlist.listWishLabels.execute()).resolves.toEqual(
            ok(A_WISH_LABEL_LIST),
        );
        expect(fakeFetch.calls.map(({ url }) => url)).toEqual([
            'http://api.test/wish-claims',
            'http://api.test/wish-labels',
        ]);
    });

    it('builds the gift idea use cases on the same session', async () => {
        const wishlist = createWishlistModule('http://api.test', 5000, () =>
            Promise.resolve('session-token-1'),
        );
        fakeFetch.givenResponse(200, JSON.stringify(A_GIFT_IDEA_LIST));
        await expect(wishlist.listMyGiftIdeas.execute()).resolves.toEqual(
            ok(A_GIFT_IDEA_LIST),
        );
        expect(fakeFetch.calls.map(({ url }) => url)).toEqual([
            'http://api.test/gift-ideas',
        ]);
    });
});
