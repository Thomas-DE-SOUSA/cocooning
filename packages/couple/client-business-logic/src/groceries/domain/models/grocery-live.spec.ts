import { GroceryLiveEventTypeEnum } from '@cocooning/couple-contract/groceries';
import { groceryHighlightOf, groceryPartnerPresenceOf } from './grocery-live';

const { CHANGED, PRESENCE } = GroceryLiveEventTypeEnum;
const ME = 'me';
const PARTNER = 'partner';

describe('Feature: the live signal on the screen (R10)', () => {
    it('highlights the product the other partner just changed', () => {
        expect(
            groceryHighlightOf(
                { type: CHANGED, productId: 'p1', actorId: PARTNER },
                ME,
            ),
        ).toBe('p1');
    });

    it.each([
        ['my own gesture', { type: CHANGED, productId: 'p1', actorId: ME }],
        [
            'an aisle changed',
            { type: CHANGED, productId: null, actorId: PARTNER },
        ],
        ['a presence signal', { type: PRESENCE, partnerPresent: true }],
    ] as const)('highlights nothing for %s', (_label, event) => {
        expect(groceryHighlightOf(event, ME)).toBeNull();
    });

    it('follows the presence of the other partner, and keeps it on a change', () => {
        expect(
            groceryPartnerPresenceOf(
                { type: PRESENCE, partnerPresent: true },
                false,
            ),
        ).toBe(true);
        expect(
            groceryPartnerPresenceOf(
                { type: PRESENCE, partnerPresent: false },
                true,
            ),
        ).toBe(false);
        expect(
            groceryPartnerPresenceOf(
                { type: CHANGED, productId: 'p1', actorId: PARTNER },
                true,
            ),
        ).toBe(true);
    });
});
