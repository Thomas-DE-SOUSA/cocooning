import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { GiftIdeaPhotoFileService } from '../../domain/services/gift-idea-photo-file.service';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';

export type DeleteGiftIdeaCommand = {
    readonly giftIdeaId: string;
};

// R16: the author deletes their idea softly, then the file of its photo (a failed deletion leaves an unread file).
export class DeleteGiftIdeaUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly giftIdeaPhotoFileService: GiftIdeaPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteGiftIdeaCommand,
    ): Promise<void> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        giftIdea.delete(this.dateTimeProvider.now());
        await this.giftIdeaRepository.save(giftIdea);
        await this.giftIdeaPhotoFileService.discard(giftIdea.photoFileKey);
    }
}
