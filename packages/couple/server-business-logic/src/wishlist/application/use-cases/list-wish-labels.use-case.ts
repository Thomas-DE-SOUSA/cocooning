import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishLabelRepository } from '../../domain/ports/wish-label.repository';
import {
    type WishLabelView,
    toWishLabelViews,
} from '../mappers/wish-label-view.mapper';

// R6: the live labels of the couple, in creation order.
export class ListWishLabelsUseCase {
    constructor(private readonly wishLabelRepository: WishLabelRepository) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<WishLabelView>> {
        const labels = await this.wishLabelRepository.findAll(context.coupleId);
        return toWishLabelViews(labels);
    }
}
