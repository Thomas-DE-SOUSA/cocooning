import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { GiftIdeaPhotoFileService } from '../../domain/services/gift-idea-photo-file.service';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';

export type RemoveGiftIdeaPhotoCommand = {
    readonly giftIdeaId: string;
};

// R14, R16: the row forgets the photo first, then its file is deleted; a failed deletion leaves an unread file.
export class RemoveGiftIdeaPhotoUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly giftIdeaPhotoFileService: GiftIdeaPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RemoveGiftIdeaPhotoCommand,
    ): Promise<void> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        const key = giftIdea.removePhoto(this.dateTimeProvider.now());
        await this.giftIdeaRepository.save(giftIdea);
        await this.giftIdeaPhotoFileService.discard(key);
    }
}
