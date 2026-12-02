import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishLabelPreconditionService } from '../../domain/services/wish-label-precondition.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import {
    type WishDetailsInput,
    createWishDetails,
} from '../../domain/value-objects/wish-details';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

// Every detail is sent again: the form shows them all and returns them all.
export type EditWishCommand = WishDetailsInput & {
    readonly wishId: string;
};

// R5: only the author edits a wish; never one of their own claims, so nothing is claimed by them (R7).
export class EditWishUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishLabelPreconditionService: WishLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditWishCommand,
    ): Promise<WishView> {
        await this.wishLabelPreconditionService.ensureLabelUsable(
            context,
            command.labelId,
        );
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const details = createWishDetails(command);
        wish.edit(context.userId, details, this.dateTimeProvider.now());
        await this.wishRepository.save(wish);
        await this.eventPublishingService.publishAndClear([wish]);
        return toWishView(wish, context.userId, []);
    }
}
