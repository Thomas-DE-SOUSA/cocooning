import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { GiftIdeaPhotoFileService } from '../../domain/services/gift-idea-photo-file.service';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import { WishPhotoContent } from '../../domain/value-objects/wish-photo-content.vo';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

export type SetGiftIdeaPhotoCommand = {
    readonly giftIdeaId: string;
    readonly content: Uint8Array;
};

// R14, R16: the author gives their idea a photo of the phone, checked like a wish photo. The new file is stored
// before the row and the old one deleted after: a failure leaves an unread file, never an idea whose photo has no bytes.
export class SetGiftIdeaPhotoUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly giftIdeaPhotoFileService: GiftIdeaPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetGiftIdeaPhotoCommand,
    ): Promise<GiftIdeaView> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        const content = WishPhotoContent.create(command.content);
        const previousKey = giftIdea.photoFileKey;
        const key = giftIdea.replacePhoto(
            content.contentType,
            this.dateTimeProvider.now(),
        );
        await this.giftIdeaPhotoFileService.store(key, content);
        await this.giftIdeaRepository.save(giftIdea);
        await this.giftIdeaPhotoFileService.discard(previousKey);
        return toGiftIdeaView(giftIdea);
    }
}
