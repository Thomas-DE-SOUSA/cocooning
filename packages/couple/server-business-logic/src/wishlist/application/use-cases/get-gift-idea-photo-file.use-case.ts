import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { GiftIdeaPhotoFileService } from '../../domain/services/gift-idea-photo-file.service';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import {
    type WishPhotoFileView,
    toWishPhotoFileView,
} from '../mappers/wish-photo-file-view.mapper';

export type GetGiftIdeaPhotoFileCommand = {
    readonly giftIdeaId: string;
};

// R13, R14: the bytes of the photo of an idea, for its author only; the same view as a wish photo.
export class GetGiftIdeaPhotoFileUseCase {
    constructor(
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly giftIdeaPhotoFileService: GiftIdeaPhotoFileService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetGiftIdeaPhotoFileCommand,
    ): Promise<WishPhotoFileView> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        return toWishPhotoFileView(
            await this.giftIdeaPhotoFileService.read(giftIdea),
        );
    }
}
