import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

export type GetGiftIdeaCommand = {
    readonly giftIdeaId: string;
};

// R13: one idea of the reader; the partner's answers like an unknown one.
export class GetGiftIdeaUseCase {
    constructor(
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetGiftIdeaCommand,
    ): Promise<GiftIdeaView> {
        return toGiftIdeaView(
            await this.giftIdeaPreconditionService.loadOwnGiftIdea(
                context,
                command.giftIdeaId,
            ),
        );
    }
}
