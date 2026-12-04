import type {
    GiftIdeaResponse,
    WishClaimResponse,
} from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';

export type GiftsSummary = {
    readonly toBuyCount: number;
    readonly boughtCount: number;
    readonly totalLeftCents: number;
};

type Gift = Pick<WishClaimResponse, 'purchased' | 'priceCents'>;

// R10: a claimed wish set aside by its author is « ne l'achète pas », never left to buy.
const isClaimLeftToBuy = (claim: WishClaimResponse): boolean =>
    !claim.purchased && claim.status === WishStatusEnum.AVAILABLE;

// R8, R15: the head of « À offrir », my claims and my planned ideas; an idea not planned stays out of it, and a gift
// without a price adds nothing to the total.
export const presentGiftsSummary = (
    claims: readonly WishClaimResponse[],
    giftIdeas: readonly GiftIdeaResponse[],
): GiftsSummary => {
    const plannedIdeas = giftIdeas.filter(({ planned }) => planned);
    const leftToBuy: readonly Gift[] = [
        ...claims.filter(isClaimLeftToBuy),
        ...plannedIdeas.filter(({ purchased }) => !purchased),
    ];
    const gifts: readonly Gift[] = [...claims, ...plannedIdeas];
    return {
        toBuyCount: leftToBuy.length,
        boughtCount: gifts.filter(({ purchased }) => purchased).length,
        totalLeftCents: leftToBuy.reduce(
            (total, { priceCents }) =>
                priceCents === null ? total : total + priceCents,
            0,
        ),
    };
};
