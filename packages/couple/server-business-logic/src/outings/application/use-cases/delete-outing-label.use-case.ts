import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingLabelRepository } from '../../domain/ports/outing-label.repository';
import type { OutingLabelPreconditionService } from '../../domain/services/outing-label-precondition.service';

export type DeleteOutingLabelCommand = {
    readonly outingLabelId: string;
};

// R8: either partner deletes a label no date of theirs carries, softly; never the Restaurant.
export class DeleteOutingLabelUseCase {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
        private readonly outingLabelPreconditionService: OutingLabelPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: DeleteOutingLabelCommand,
    ): Promise<void> {
        const label = await this.outingLabelPreconditionService.loadOutingLabel(
            context,
            command.outingLabelId,
        );
        await this.outingLabelPreconditionService.ensureLabelUnused(
            context,
            label,
        );
        label.delete(context.userId, this.dateTimeProvider.now());
        await this.outingLabelRepository.save(label);
        await this.eventPublishingService.publishAndClear([label]);
    }
}
