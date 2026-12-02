import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type {
    ExecutionContext,
    PartnerContext,
} from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../../domain/exceptions/wishlist.exception';
import type { PairedCoupleProvider } from '../../domain/ports/paired-couple.provider';

// Decision 0041: the API turns the partner of the session into the context of the wishlist, read from pairing (decision 0006).
export class WishlistCoupleGuardService {
    constructor(private readonly pairedCoupleProvider: PairedCoupleProvider) {}

    // Decision 0041: without a formed couple there are no wishes.
    async resolveExecutionContext(
        partner: PartnerContext,
    ): Promise<ExecutionContext> {
        const coupleId = await this.pairedCoupleProvider.findPairedCoupleIdOf(
            partner.userId,
        );
        if (coupleId !== null) return { coupleId, userId: partner.userId };
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED,
            message: 'The wishlist needs a formed couple',
        });
    }
}
