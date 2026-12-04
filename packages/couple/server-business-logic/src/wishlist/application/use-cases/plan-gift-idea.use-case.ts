import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

export type PlanGiftIdeaCommand = {
    readonly giftIdeaId: string;
};

// R15, R16: « Je vais l'offrir » moves the idea into « À offrir »; GIFT_IDEA_STATUS_INVALID if it is there already.
export class PlanGiftIdeaUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: PlanGiftIdeaCommand,
    ): Promise<GiftIdeaView> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        giftIdea.plan(this.dateTimeProvider.now());
        await this.giftIdeaRepository.save(giftIdea);
        return toGiftIdeaView(giftIdea);
    }
}
