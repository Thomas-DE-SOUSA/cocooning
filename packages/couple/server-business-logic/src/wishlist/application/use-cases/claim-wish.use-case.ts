import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { WishClaim } from '../../domain/models/wish-claim.aggregate';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import {
    type WishClaimView,
    toWishClaimView,
} from '../mappers/wish-claim-view.mapper';

export type ClaimWishCommand = {
    readonly wishId: string;
};

// R7: « Je m'en occupe » on an available wish of the partner; the answer is the new item of « À offrir » (R8).
export class ClaimWishUseCase {
    constructor(
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: ClaimWishCommand,
    ): Promise<WishClaimView> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const claim = WishClaim.create(
            { ownerId: context.userId, wish },
            this.dateTimeProvider.now(),
        );
        await this.wishClaimRepository.save(claim);
        await this.eventPublishingService.publishAndClear([claim]);
        return toWishClaimView({ claim, wish }, context.userId);
    }
}
