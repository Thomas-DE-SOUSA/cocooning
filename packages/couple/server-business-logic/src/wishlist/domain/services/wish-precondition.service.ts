import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { Wish } from '../models/wish.aggregate';
import type { WishRepository } from '../ports/wish.repository';
import { WishAccessValidator } from './wish-access.validator';

export class WishPreconditionService {
    constructor(private readonly wishRepository: WishRepository) {}

    // R1: both partners see every wish of the couple; unknown, deleted or of another couple, the answer is the same.
    async loadWish(context: ExecutionContext, wishId: string): Promise<Wish> {
        const wish = await this.wishRepository.findById(
            context.coupleId,
            wishId,
        );
        if (wish !== null) return wish;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            message: 'Wish not found',
        });
    }

    // R5: the wish of the couple that the reader wrote, checked before reading anything for it (the link of R3).
    async loadOwnWish(
        context: ExecutionContext,
        wishId: string,
    ): Promise<Wish> {
        const wish = await this.loadWish(context, wishId);
        WishAccessValidator.ensureAuthor(wish.ownerId, context.userId);
        return wish;
    }
}
