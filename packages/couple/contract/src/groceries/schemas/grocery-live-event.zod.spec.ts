import {
    GroceryLiveEventSchema,
    GroceryLiveEventTypeEnum,
} from './grocery-live-event.zod';

describe('Feature: the live signal of a grocery list (R10)', () => {
    it('lists its two kinds of event', () => {
        expect(GroceryLiveEventTypeEnum).toEqual({
            CHANGED: 'CHANGED',
            PRESENCE: 'PRESENCE',
        });
    });

    it.each([
        [{ type: 'CHANGED', productId: 'p1', actorId: 'a1' }],
        [{ type: 'CHANGED', productId: null, actorId: 'a1' }],
        [{ type: 'PRESENCE', partnerPresent: true }],
    ])('reads %p', (event) => {
        expect(GroceryLiveEventSchema.parse(event)).toEqual(event);
    });

    it.each([
        [{ type: 'CHANGED', productId: 'p1' }],
        [{ type: 'PRESENCE' }],
        [{ type: 'NAME', name: 'Déodorant' }],
    ])('rejects %p', (event) => {
        expect(GroceryLiveEventSchema.safeParse(event).success).toBe(false);
    });
});
