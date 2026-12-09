import {
    A_GROCERY_PARTNER_ID,
    THE_OTHER_GROCERY_PARTNER_ID,
} from '@cocooning/couple-client-business-logic/testing';
import type { GroceryLiveEvent } from '@cocooning/couple-contract/groceries';
import {
    type GroceryLiveViewer,
    presentGroceryLiveChange,
} from './grocery-live-change.presenter';

const changed = (
    actorId: string,
    productId: string | null,
): GroceryLiveEvent => ({
    type: 'CHANGED',
    productId,
    actorId,
});

const viewer = (change: Partial<GroceryLiveViewer>): GroceryLiveViewer => ({
    viewerId: null,
    ownProductIds: new Set(),
    isActing: false,
    ...change,
});

describe('Feature: telling the other partner gestures apart (R10)', () => {
    it('highlights what the other changed once this phone knows its partner id', () => {
        expect(
            presentGroceryLiveChange(
                changed(THE_OTHER_GROCERY_PARTNER_ID, 'p-lait'),
                viewer({ viewerId: A_GROCERY_PARTNER_ID }),
            ),
        ).toEqual({
            viewerId: A_GROCERY_PARTNER_ID,
            highlightedProductId: 'p-lait',
        });
    });

    it('learns its partner id from the signal of its own gesture, without highlighting it', () => {
        expect(
            presentGroceryLiveChange(
                changed(A_GROCERY_PARTNER_ID, 'p-lait'),
                viewer({ ownProductIds: new Set(['p-lait']) }),
            ),
        ).toEqual({
            viewerId: A_GROCERY_PARTNER_ID,
            highlightedProductId: null,
        });
    });

    it('takes a signal arriving while one of its commands is on its way for its own', () => {
        expect(
            presentGroceryLiveChange(
                changed(A_GROCERY_PARTNER_ID, 'p-new'),
                viewer({ isActing: true }),
            ).highlightedProductId,
        ).toBeNull();
    });

    it('takes a signal it did not cause for the other partner, before knowing itself', () => {
        expect(
            presentGroceryLiveChange(
                changed(THE_OTHER_GROCERY_PARTNER_ID, 'p-lait'),
                viewer({}),
            ),
        ).toEqual({ viewerId: null, highlightedProductId: 'p-lait' });
    });

    it('highlights nothing for an aisle or a presence', () => {
        expect(
            presentGroceryLiveChange(
                changed(THE_OTHER_GROCERY_PARTNER_ID, null),
                viewer({}),
            ).highlightedProductId,
        ).toBeNull();
        expect(
            presentGroceryLiveChange(
                { type: 'PRESENCE', partnerPresent: true },
                viewer({ viewerId: A_GROCERY_PARTNER_ID }),
            ),
        ).toEqual({
            viewerId: A_GROCERY_PARTNER_ID,
            highlightedProductId: null,
        });
    });
});
