import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { createOutingMemoryInput } from '../../domain/value-objects/outing-memory-input';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

export type EditOutingMemoryCommand = {
    readonly outingId: string;
    readonly outingMemoryId: string;
    readonly day: string;
    readonly note: string | null;
};

// R12: whoever sees the date corrects the day or the word of one of its memories.
export class EditOutingMemoryUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditOutingMemoryCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const now = this.dateTimeProvider.now();
        const memory = createOutingMemoryInput(command, now);
        outing.editMemory(context.userId, command.outingMemoryId, memory, now);
        await this.outingRepository.save(outing);
        await this.eventPublishingService.publishAndClear([outing]);
        return toOutingView(outing, context.userId);
    }
}
