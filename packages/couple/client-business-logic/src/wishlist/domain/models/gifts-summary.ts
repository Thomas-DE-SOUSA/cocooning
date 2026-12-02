import type { WishClaimResponse } from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';

export type GiftsSummary = {
    readonly toBuyCount: number;
    readonly boughtCount: number;
    readonly totalLeftCents: number;
};

// R10: a claimed wish set aside by its author is « ne l'achète pas », never left to buy.
const isLeftToBuy = (claim: WishClaimResponse): boolean =>
    !claim.purchased && claim.status === WishStatusEnum.AVAILABLE;

// R8: the head of « À offrir »; a gift without a price adds nothing to the total.
export const presentGiftsSummary = (
    claims: readonly WishClaimResponse[],
): GiftsSummary => {
    const leftToBuy = claims.filter(isLeftToBuy);
    return {
        toBuyCount: leftToBuy.length,
        boughtCount: claims.filter((claim) => claim.purchased).length,
        totalLeftCents: leftToBuy.reduce(
            (total, { priceCents }) =>
                priceCents === null ? total : total + priceCents,
            0,
        ),
    };
};
