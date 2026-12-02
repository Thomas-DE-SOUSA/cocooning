import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishPhotoFileService } from '../../domain/services/wish-photo-file.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';

export type RemoveWishPhotoCommand = {
    readonly wishId: string;
};

// R2, R5: the row forgets the photo first, then its file is deleted; a failed deletion leaves an unread file.
export class RemoveWishPhotoUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishPhotoFileService: WishPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RemoveWishPhotoCommand,
    ): Promise<void> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const key = wish.removePhoto(
            context.userId,
            this.dateTimeProvider.now(),
        );
        await this.wishRepository.save(wish);
        await this.wishPhotoFileService.discard(key);
        await this.eventPublishingService.publishAndClear([wish]);
    }
}
