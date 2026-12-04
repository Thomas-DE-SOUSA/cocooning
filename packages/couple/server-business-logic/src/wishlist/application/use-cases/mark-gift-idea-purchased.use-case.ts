import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

export type MarkGiftIdeaPurchasedCommand = {
    readonly giftIdeaId: string;
    readonly purchased: boolean;
};

// R15: the author ticks or clears « Acheté » on a planned idea, as on a claimed wish.
export class MarkGiftIdeaPurchasedUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: MarkGiftIdeaPurchasedCommand,
    ): Promise<GiftIdeaView> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        giftIdea.markPurchased(command.purchased, this.dateTimeProvider.now());
        await this.giftIdeaRepository.save(giftIdea);
        return toGiftIdeaView(giftIdea);
    }
}
