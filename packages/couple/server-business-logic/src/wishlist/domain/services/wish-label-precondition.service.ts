import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_LABEL_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { WishLabel } from '../models/wish-label.aggregate';
import type { WishLabelRepository } from '../ports/wish-label.repository';

export class WishLabelPreconditionService {
    constructor(private readonly wishLabelRepository: WishLabelRepository) {}

    // R6: unknown, deleted or of another couple, the answer is the same.
    async loadWishLabel(
        context: ExecutionContext,
        wishLabelId: string,
    ): Promise<WishLabel> {
        const label = await this.wishLabelRepository.findById(
            context.coupleId,
            wishLabelId,
        );
        if (label !== null) return label;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
            message: 'Wish label not found',
        });
    }

    // R6: no label, or a live label of the couple.
    async ensureLabelUsable(
        context: ExecutionContext,
        wishLabelId: string | null,
    ): Promise<void> {
        if (wishLabelId === null) return;
        await this.loadWishLabel(context, wishLabelId);
    }

    // R6: at most WISH_LABEL_MAX_COUNT live labels; two creations at the same instant may pass it, a known limit.
    async ensureLabelRoomLeft(context: ExecutionContext): Promise<void> {
        const count = await this.wishLabelRepository.countLive(
            context.coupleId,
        );
        if (count < WISH_LABEL_MAX_COUNT) return;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_LABEL_LIMIT_REACHED,
            message: 'The couple has as many wish labels as allowed',
            context: { max: WISH_LABEL_MAX_COUNT },
        });
    }
}
