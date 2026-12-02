import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishPhotoFileService } from '../../domain/services/wish-photo-file.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import { WishPhotoContent } from '../../domain/value-objects/wish-photo-content.vo';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

export type SetWishPhotoCommand = {
    readonly wishId: string;
    readonly content: Uint8Array;
};

// R2, R5: the author gives their wish a photo of the phone. The new file is stored before the row and the old one
// deleted after: a failure leaves an unread file, never a wish whose photo has no bytes.
export class SetWishPhotoUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishPhotoFileService: WishPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetWishPhotoCommand,
    ): Promise<WishView> {
        const wish = await this.wishPreconditionService.loadOwnWish(
            context,
            command.wishId,
        );
        const content = WishPhotoContent.create(command.content);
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
