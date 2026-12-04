import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import {
    type GiftIdeaView,
    toGiftIdeaViews,
} from '../mappers/gift-idea-view.mapper';

// R13: « Mes idées », the reader's ideas only, planned ones last, each group in the order of R4.
export class ListMyGiftIdeasUseCase {
    constructor(private readonly giftIdeaRepository: GiftIdeaRepository) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<GiftIdeaView>> {
        return toGiftIdeaViews(
            await this.giftIdeaRepository.findAllOwn(
                context.coupleId,
                context.userId,
            ),
        );
    }
}
