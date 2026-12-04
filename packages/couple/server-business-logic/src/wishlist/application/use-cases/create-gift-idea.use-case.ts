import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { GiftIdea } from '../../domain/models/gift-idea.aggregate';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import {
    type GiftIdeaDetailsInput,
    createGiftIdeaDetails,
} from '../../domain/value-objects/gift-idea-details';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

export type CreateGiftIdeaCommand = GiftIdeaDetailsInput;

// R13, R14: a partner keeps a new gift idea for the other, not planned; no event, so nothing can betray it (decision 0067).
export class CreateGiftIdeaUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateGiftIdeaCommand,
    ): Promise<GiftIdeaView> {
        const details = createGiftIdeaDetails(command);
        const giftIdea = GiftIdea.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details,
            },
            this.dateTimeProvider.now(),
        );
        await this.giftIdeaRepository.save(giftIdea);
        return toGiftIdeaView(giftIdea);
    }
}
