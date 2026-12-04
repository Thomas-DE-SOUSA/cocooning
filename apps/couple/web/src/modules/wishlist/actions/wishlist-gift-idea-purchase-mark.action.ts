'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { markGiftIdeaPurchased } from '../services/gift-idea-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R15: « Acheté » on a planned idea, ticked or cleared.
export async function wishlistGiftIdeaPurchaseMarkAction(
    giftIdeaId: string,
    purchased: boolean,
): Promise<Result<null, ApiError>> {
    const { markGiftIdeaPurchased: markPurchased } = wishlistModule();
    return markGiftIdeaPurchased(giftIdeaId, purchased, (id, value) =>
        markPurchased.execute(id, value),
    );
}
