import { presentGiftsSummary } from '@cocooning/couple-client-business-logic/wishlist';
import type { WishClaimResponse } from '@cocooning/couple-contract/wishlist';
import type {
    GiftRow,
    GiftsSummaryView,
} from '../view-models/gift-row.view-model';
import { presentWishPrice, toWishCard } from './wish-card.presenter';
import type { WishLabelIndex } from './wish-labels.presenter';

const toGiftRow = (
    claim: WishClaimResponse,
    labels: WishLabelIndex,
): GiftRow => ({
    ...toWishCard(claim, labels),
    link: claim.link,
    size: claim.size,
    purchased: claim.purchased,
});

// R8, R10: « À offrir » in the order of the API, under what is left to buy and its total.
export function presentGifts(
    claims: readonly WishClaimResponse[],
    labels: WishLabelIndex,
): { readonly summary: GiftsSummaryView; readonly gifts: readonly GiftRow[] } {
    const { toBuyCount, boughtCount, totalLeftCents } = presentGiftsSummary(
        claims,
        [],
    );
    return {
        summary: {
            toBuyCount,
            boughtCount,
            totalLeft: presentWishPrice(totalLeftCents) ?? '',
        },
        gifts: claims.map((claim) => toGiftRow(claim, labels)),
    };
}
