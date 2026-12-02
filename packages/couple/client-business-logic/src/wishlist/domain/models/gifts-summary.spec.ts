import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { A_WISH_CLAIM } from '../../../testing/wishlist-fixtures';
import { presentGiftsSummary } from './gifts-summary';

const aGift = (change: Partial<typeof A_WISH_CLAIM>) => ({
    ...A_WISH_CLAIM,
    ...change,
});

describe('Feature: the head of « À offrir » (R8, R10)', () => {
    it('counts nothing without a gift', () => {
        expect(presentGiftsSummary([])).toEqual({
            toBuyCount: 0,
            boughtCount: 0,
            totalLeftCents: 0,
        });
    });

    it('counts the gifts left to buy, their total, and the gifts bought apart', () => {
        expect(
            presentGiftsSummary([
                aGift({ priceCents: 4500 }),
                aGift({ priceCents: 1250 }),
                aGift({ priceCents: 9900, purchased: true }),
            ]),
        ).toEqual({ toBuyCount: 2, boughtCount: 1, totalLeftCents: 5750 });
    });

    it('counts a gift without a price as left to buy, adding nothing to the total', () => {
        expect(presentGiftsSummary([aGift({ priceCents: null })])).toEqual({
            toBuyCount: 1,
            boughtCount: 0,
            totalLeftCents: 0,
        });
    });

    it('leaves out a gift set aside by its author, « ne l’achète pas » (R10)', () => {
        expect(
            presentGiftsSummary([
                aGift({ status: WishStatusEnum.SET_ASIDE }),
                aGift({ status: WishStatusEnum.SET_ASIDE, purchased: true }),
            ]),
        ).toEqual({ toBuyCount: 0, boughtCount: 1, totalLeftCents: 0 });
    });
});
