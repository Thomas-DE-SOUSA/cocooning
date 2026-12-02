'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { previewWishLink } from '../services/wish-photo-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R3: « Remplir », the title, the image and the price the page gives.
export async function wishlistWishLinkPreviewAction(
    url: string,
): Promise<Result<WishLinkPreviewResponse, ApiError>> {
    return previewWishLink(url, wishlistModule().previewWishLink);
}
