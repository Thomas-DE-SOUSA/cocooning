import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';

export type DeleteOutingCommand = {
    readonly outingId: string;
};

// R1: whoever sees the date deletes it, softly, with its memories.
export class DeleteOutingUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteOutingCommand,
    ): Promise<void> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        outing.delete(context.userId, this.dateTimeProvider.now());
        await this.outingRepository.save(outing);
        await this.eventPublishingService.publishAndClear([outing]);
    }
}
