import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type {
    DateTimeProvider,
    UnitOfWork,
} from '@cocooning/shared-kernel/ports';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishPhotoFileService } from '../../domain/services/wish-photo-file.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';

export type DeleteWishCommand = {
    readonly wishId: string;
};

// R5, R12: the author deletes their wish softly, and its claim with it in the same transaction; then the file of its
// photo, as withdrawing an instant photo does (a failed deletion leaves an unread file).
export class DeleteWishUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly unitOfWork: UnitOfWork,
        private readonly wishPhotoFileService: WishPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteWishCommand,
    ): Promise<void> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const claim = await this.wishClaimRepository.findByWish(
            context.coupleId,
            command.wishId,
        );
        wish.delete(context.userId, claim, this.dateTimeProvider.now());
        await this.unitOfWork.run(async () => {
            await this.wishRepository.save(wish);
            await this.wishClaimRepository.deleteOfWish(wish);
        });
        await this.wishPhotoFileService.discard(wish.photoFileKey);
        await this.eventPublishingService.publishAndClear([wish]);
    }
}
