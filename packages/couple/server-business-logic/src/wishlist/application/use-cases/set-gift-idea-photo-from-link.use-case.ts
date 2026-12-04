import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { GiftIdeaRepository } from '../../domain/ports/gift-idea.repository';
import type { WishLinkReader } from '../../domain/ports/wish-link-reader';
import type { GiftIdeaPhotoFileService } from '../../domain/services/gift-idea-photo-file.service';
import type { GiftIdeaPreconditionService } from '../../domain/services/gift-idea-precondition.service';
import { WishPhotoContent } from '../../domain/value-objects/wish-photo-content.vo';
import {
    type GiftIdeaView,
    toGiftIdeaView,
} from '../mappers/gift-idea-view.mapper';

export type SetGiftIdeaPhotoFromLinkCommand = {
    readonly giftIdeaId: string;
    readonly imageUrl: string;
};

// R14, decision 0067: the image « Remplir » found is downloaded once the author saved the idea, through the same
// guarded reader as a wish; only the author's own idea makes the API read an address.
export class SetGiftIdeaPhotoFromLinkUseCase {
    constructor(
        private readonly giftIdeaRepository: GiftIdeaRepository,
        private readonly giftIdeaPreconditionService: GiftIdeaPreconditionService,
        private readonly wishLinkReader: WishLinkReader,
        private readonly giftIdeaPhotoFileService: GiftIdeaPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetGiftIdeaPhotoFromLinkCommand,
    ): Promise<GiftIdeaView> {
        const giftIdea = await this.giftIdeaPreconditionService.loadOwnGiftIdea(
            context,
            command.giftIdeaId,
        );
        const bytes = await this.wishLinkReader.readImage(command.imageUrl);
        const content = WishPhotoContent.create(bytes);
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
