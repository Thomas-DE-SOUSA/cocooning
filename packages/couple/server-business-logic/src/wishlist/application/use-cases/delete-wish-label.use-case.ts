import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type {
    DateTimeProvider,
    UnitOfWork,
} from '@cocooning/shared-kernel/ports';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishLabelRepository } from '../../domain/ports/wish-label.repository';
import type { WishLabelPreconditionService } from '../../domain/services/wish-label-precondition.service';

export type DeleteWishLabelCommand = {
    readonly wishLabelId: string;
};

// R6: either partner deletes a label of the couple, softly; its wishes stay, without it, in the same transaction.
export class DeleteWishLabelUseCase {
    constructor(
        private readonly wishLabelRepository: WishLabelRepository,
        private readonly wishRepository: WishRepository,
        private readonly wishLabelPreconditionService: WishLabelPreconditionService,
        private readonly unitOfWork: UnitOfWork,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteWishLabelCommand,
    ): Promise<void> {
        const label = await this.wishLabelPreconditionService.loadWishLabel(
            context,
            command.wishLabelId,
        );
        label.delete(context.userId, this.dateTimeProvider.now());
        await this.unitOfWork.run(async () => {
            await this.wishLabelRepository.save(label);
            await this.wishRepository.clearLabel(label);
        });
        await this.eventPublishingService.publishAndClear([label]);
    }
}
