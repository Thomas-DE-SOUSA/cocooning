import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { GiftIdea } from '../models/gift-idea.aggregate';
import type { GiftIdeaRepository } from '../ports/gift-idea.repository';

export class GiftIdeaPreconditionService {
    constructor(private readonly giftIdeaRepository: GiftIdeaRepository) {}

    // R13, R16: the reader's own idea; the partner's, a deleted one or another couple's answer like an unknown one.
    async loadOwnGiftIdea(
        context: ExecutionContext,
        giftIdeaId: string,
    ): Promise<GiftIdea> {
        const giftIdea = await this.giftIdeaRepository.findOwnById(
            context.coupleId,
            context.userId,
            giftIdeaId,
        );
        if (giftIdea !== null) return giftIdea;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            message: 'Gift idea not found',
        });
    }
}
