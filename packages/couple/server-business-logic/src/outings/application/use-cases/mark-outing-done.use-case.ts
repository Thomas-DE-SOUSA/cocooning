import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { createOutingMemoryInput } from '../../domain/value-objects/outing-memory-input';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

// The day is null for today in Paris (R12); the visibility is the one the memory takes (R13).
export type MarkOutingDoneCommand = {
    readonly outingId: string;
    readonly day: string | null;
    readonly note: string | null;
    readonly visibility: OutingVisibility;
};

// R12, R13: « On l'a fait », a memory, the date in « Souvenirs », mine alone or ours as asked.
export class MarkOutingDoneUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: MarkOutingDoneCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const now = this.dateTimeProvider.now();
        const memory = createOutingMemoryInput(command, now);
        outing.markDone(context.userId, memory, command.visibility, now);
        await this.outingRepository.save(outing);
        await this.eventPublishingService.publishAndClear([outing]);
        return toOutingView(outing, context.userId);
    }
}
