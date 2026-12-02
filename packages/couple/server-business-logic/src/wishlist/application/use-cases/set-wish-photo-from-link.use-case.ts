import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishLinkReader } from '../../domain/ports/wish-link-reader';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishPhotoFileService } from '../../domain/services/wish-photo-file.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import { WishPhotoContent } from '../../domain/value-objects/wish-photo-content.vo';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

export type SetWishPhotoFromLinkCommand = {
    readonly wishId: string;
    readonly imageUrl: string;
};

// R3, decision 0061: the image « Remplir » found is downloaded once the author saved the card, and stored like a
// photo of the phone; the card no longer depends on the shop. Only the author's wish makes the API read an address.
export class SetWishPhotoFromLinkUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishLinkReader: WishLinkReader,
        private readonly wishPhotoFileService: WishPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetWishPhotoFromLinkCommand,
    ): Promise<WishView> {
        const wish = await this.wishPreconditionService.loadOwnWish(
            context,
            command.wishId,
        );
        const bytes = await this.wishLinkReader.readImage(command.imageUrl);
        const content = WishPhotoContent.create(bytes);
        const previousKey = wish.photoFileKey;
        const key = wish.replacePhoto(
            context.userId,
            content.contentType,
            this.dateTimeProvider.now(),
        );
        await this.wishPhotoFileService.store(key, content);
        await this.wishRepository.save(wish);
        await this.wishPhotoFileService.discard(previousKey);
        await this.eventPublishingService.publishAndClear([wish]);
        return toWishView(wish, context.userId, []);
    }
}
