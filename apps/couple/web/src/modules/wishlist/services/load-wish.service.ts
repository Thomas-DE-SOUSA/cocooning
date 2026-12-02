import 'server-only';
import { WishParamsRequestSchema } from '@cocooning/couple-contract/wishlist';
import { fail } from '@cocooning/shared-kernel/utils';
import type { WishReading } from '../view-models/wish-page.view-model';
import { invalidInput } from './wish-commands.service';
import { wishlistModule } from './wishlist-module.factory';

// Read by the page of a wish with the session cookie of the request (decision 0036): the wish and the labels.
export async function loadWish(wishIdInput: string): Promise<WishReading> {
    const wishlist = wishlistModule();
    const params = WishParamsRequestSchema.safeParse({ wishId: wishIdInput });
    const [wish, labels] = await Promise.all([
        params.success
            ? wishlist.getWish.execute(params.data.wishId)
            : Promise.resolve(fail(invalidInput('Invalid wish id'))),
        wishlist.listWishLabels.execute(),
    ]);
    return { wish, labels };
}
