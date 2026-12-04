import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import {
    type GiftIdeaDetailsInput,
    createGiftIdeaDetails,
} from '../../domain/value-objects/gift-idea-details';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

// Every detail is sent again: the form shows them all and returns them all.
export type EditGiftIdeaCommand = GiftIdeaDetailsInput & {
    readonly giftIdeaId: string;
};

// R14, R16: the author edits their idea; the partner's answers like an unknown one.
export class EditGiftIdeaUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditGiftIdeaCommand,
    ): Promise<GiftIdeaView> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        const details = createGiftIdeaDetails(command);
        giftIdea.edit(details, this.dateTimeProvider.now());
        await this.giftIdeaRepository.save(giftIdea);
        return toGiftIdeaView(giftIdea);
    }
}
