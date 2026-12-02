import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishClaimPreconditionService } from '../../domain/services/wish-claim-precondition.service';

export type UnclaimWishCommand = {
    readonly wishId: string;
};

// R7: « Je ne m'en occupe plus », by the partner who claimed it only.
export class UnclaimWishUseCase {
    constructor(
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly wishClaimPreconditionService: WishClaimPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: UnclaimWishCommand,
    ): Promise<void> {
        const claim = await this.wishClaimPreconditionService.loadOwnClaim(
            context,
            command.wishId,
        );
        claim.withdraw(this.dateTimeProvider.now());
        await this.wishClaimRepository.save(claim);
        await this.eventPublishingService.publishAndClear([claim]);
    }
}
