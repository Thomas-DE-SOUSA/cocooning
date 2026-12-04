import { presentGiftsSummary } from '@cocooning/couple-client-business-logic/wishlist';
import type {
    GiftIdeaResponse,
    WishClaimResponse,
} from '@cocooning/couple-contract/wishlist';
import type { GiftIdeaCard } from '../view-models/gift-idea-card.view-model';
import type {
    GiftRow,
    GiftsSummaryView,
} from '../view-models/gift-row.view-model';
import { toGiftIdeaCard } from './gift-idea-card.presenter';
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

// R8, R10, R15: « À offrir » in the order of the API, the claimed wishes then my planned ideas, under what is left to
// buy and its total.
export function presentGifts(
    claims: readonly WishClaimResponse[],
    giftIdeas: readonly GiftIdeaResponse[],
    labels: WishLabelIndex,
): {
    readonly summary: GiftsSummaryView;
    readonly gifts: readonly GiftRow[];
    readonly ideas: readonly GiftIdeaCard[];
} {
    const { toBuyCount, boughtCount, totalLeftCents } = presentGiftsSummary(
        claims,
        giftIdeas,
    );
    return {
        summary: {
            toBuyCount,
            boughtCount,
            totalLeft: presentWishPrice(totalLeftCents) ?? '',
        },
        gifts: claims.map((claim) => toGiftRow(claim, labels)),
        ideas: giftIdeas.filter(({ planned }) => planned).map(toGiftIdeaCard),
    };
}
