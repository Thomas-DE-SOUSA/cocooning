import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryList } from './grocery-list.vo';

const AS_A = {
    coupleId: 'couple',
    userId: 'partner-a',
    partnerId: 'partner-b',
};

describe('Feature: a list per home (R1, decision 0087)', () => {
    it('« Chez moi » is the home of who asks', () => {
        const list = GroceryList.of(GroceryListKindEnum.MINE, AS_A);
        expect(list.partnerId).toBe('partner-a');
        expect(list.isHomeOf('partner-a')).toBe(true);
    });

    it('« Chez mon âme sœur » is the home of the other partner, the same list as her « Chez moi »', () => {
        const list = GroceryList.of(GroceryListKindEnum.PARTNER, AS_A);
        const hers = GroceryList.of(GroceryListKindEnum.MINE, {
            coupleId: 'couple',
            userId: 'partner-b',
            partnerId: 'partner-a',
        });
        expect(list.partnerId).toBe('partner-b');
        expect(list.equals(hers)).toBe(true);
    });
});
