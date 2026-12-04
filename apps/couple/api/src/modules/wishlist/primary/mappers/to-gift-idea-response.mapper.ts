import type {
    GiftIdeaListResponse,
    GiftIdeaResponse,
} from '@cocooning/couple-contract/wishlist';
import type { GiftIdeaView } from '@cocooning/couple-server-business-logic/wishlist';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toGiftIdeaResponse = (view: GiftIdeaView): GiftIdeaResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});

export const toGiftIdeaListResponse = (
    views: ReadonlyArray<GiftIdeaView>,
): GiftIdeaListResponse => ({ items: views.map(toGiftIdeaResponse) });
