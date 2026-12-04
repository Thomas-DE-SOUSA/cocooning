import 'server-only';
import { GiftIdeaParamsRequestSchema } from '@cocooning/couple-contract/wishlist';
import { fail } from '@cocooning/shared-kernel/utils';
import type { GiftIdeaReading } from '../view-models/gift-idea-page.view-model';
import { invalidInput } from './wish-commands.service';
import { wishlistModule } from './wishlist-module.factory';

// Read by the page of an idea with the session cookie of the request (decision 0036); only its author gets it (R13).
export async function loadGiftIdea(
    giftIdeaIdInput: string,
): Promise<GiftIdeaReading> {
    const params = GiftIdeaParamsRequestSchema.safeParse({
        giftIdeaId: giftIdeaIdInput,
    });
    if (!params.success) return fail(invalidInput('Invalid gift idea id'));
    return wishlistModule().getGiftIdea.execute(params.data.giftIdeaId);
}
