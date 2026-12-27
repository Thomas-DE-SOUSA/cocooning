import { WatchGroceryListUseCase } from '@cocooning/couple-client-business-logic/groceries';
import {
    A_GROCERY_PARTNER_ID,
    FakeGroceryLiveGateway,
    THE_OTHER_GROCERY_PARTNER_ID,
} from '@cocooning/couple-client-business-logic/testing';
import { act, renderHook } from '@testing-library/react';
import { GROCERY_HIGHLIGHT_MS } from '../data/grocery-live-settings';
import { useGroceryGestures } from './use-grocery-gestures';
import { useGroceryLive } from './use-grocery-live';

function renderLive() {
    const live = new FakeGroceryLiveGateway();
    const watch = new WatchGroceryListUseCase(live);
    const rereads: string[] = [];
    const onChanged = () => rereads.push('reread');
    const view = renderHook(() => {
        const gestures = useGroceryGestures();
        return {
            gestures,
            ...useGroceryLive({ watch, kind: 'PARTNER', gestures, onChanged }),
        };
    });
    return { ...view, live, rereads };
}

const changed = (actorId: string, productId: string) => ({
    type: 'CHANGED' as const,
    productId,
    actorId,
});

describe('Feature: the live signal of an open list (R10)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('says when the other partner is on the same list, and stops listening on leave', () => {
        const { result, live, unmount } = renderLive();

        act(() =>
            live.emit('PARTNER', { type: 'PRESENCE', partnerPresent: true }),
        );
        expect(result.current.isPartnerHere).toBe(true);
        unmount();

        expect(live.watchedKinds).toEqual([]);
    });

    it('highlights what the other changed for a while, and reads the list again', () => {
        const { result, live, rereads } = renderLive();

        act(() =>
            live.emit(
                'PARTNER',
                changed(THE_OTHER_GROCERY_PARTNER_ID, 'p-lait'),
            ),
        );
        expect(result.current.highlightedProductId).toBe('p-lait');
        expect(rereads).toEqual(['reread']);
        act(() => jest.advanceTimersByTime(GROCERY_HIGHLIGHT_MS));

        expect(result.current.highlightedProductId).toBeNull();
    });

    it('never highlights a gesture of this phone, and learns who it is from it', () => {
        const { result, live } = renderLive();

        act(() => result.current.gestures.remember('p-lait'));
        act(() =>
            live.emit('PARTNER', changed(A_GROCERY_PARTNER_ID, 'p-lait')),
        );
        expect(result.current.highlightedProductId).toBeNull();
        act(() => live.emit('PARTNER', changed(A_GROCERY_PARTNER_ID, 'p-gel')));

        expect(result.current.highlightedProductId).toBeNull();
        expect(result.current.gestures.viewer().viewerId).toBe(
            A_GROCERY_PARTNER_ID,
        );
    });

    it('reads the list again after a reconnection', () => {
        const { live, rereads } = renderLive();

        act(() => live.cut('PARTNER'));

        expect(rereads).toEqual(['reread']);
    });
});
