import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { GroceryList } from './grocery-list.vo';

const AS_A = { coupleId: 'couple', userId: 'partner-a' };

describe('Feature: the three lists of the couple (R1)', () => {
    it('« Chez nous » belongs to no partner', () => {
        const list = GroceryList.of(GroceryListKindEnum.HOME, AS_A);
        expect([list.kind, list.partnerId]).toEqual(['HOME', null]);
    });

    it('« Chez moi » is the list of who asks', () => {
        const list = GroceryList.of(GroceryListKindEnum.MINE, AS_A);
        expect([list.kind, list.partnerId]).toEqual(['MINE', 'partner-a']);
    });
});
