import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

export type RevisitOutingCommand = {
    readonly outingId: string;
};

// R14: « On y retourne », a done date back in the list, its memories kept.
export class RevisitOutingUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RevisitOutingCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        outing.revisit(context.userId, this.dateTimeProvider.now());
        await this.outingRepository.save(outing);
        await this.eventPublishingService.publishAndClear([outing]);
        return toOutingView(outing, context.userId);
    }
}
