import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishRepository } from '../../domain/ports/wish.repository';
import { type WishView, toWishViews } from '../mappers/wish-view.mapper';

// R1, R4: « Mes envies »; no claim is read, so nothing here can tell the author a wish was claimed (R7).
export class ListMyWishesUseCase {
    constructor(private readonly wishRepository: WishRepository) {}

    async execute(context: ExecutionContext): Promise<ReadonlyArray<WishView>> {
        const wishes = await this.wishRepository.findAllOf(
            context.coupleId,
            context.userId,
        );
        return toWishViews(wishes, context.userId, []);
    }
}
