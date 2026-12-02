import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { Wish } from '../../domain/models/wish.aggregate';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishLabelPreconditionService } from '../../domain/services/wish-label-precondition.service';
import {
    type WishDetailsInput,
    createWishDetails,
} from '../../domain/value-objects/wish-details';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

export type CreateWishCommand = WishDetailsInput;

// R1, R2: a partner adds a wish to their own list, available.
export class CreateWishUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishLabelPreconditionService: WishLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateWishCommand,
    ): Promise<WishView> {
        await this.wishLabelPreconditionService.ensureLabelUsable(
            context,
            command.labelId,
        );
        const details = createWishDetails(command);
        const wish = Wish.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details,
            },
            this.dateTimeProvider.now(),
        );
        await this.wishRepository.save(wish);
        await this.eventPublishingService.publishAndClear([wish]);
        return toWishView(wish, context.userId, []);
    }
}
