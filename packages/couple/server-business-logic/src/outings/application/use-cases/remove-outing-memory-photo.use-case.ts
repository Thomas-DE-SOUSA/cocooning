import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';

export type RemoveOutingMemoryPhotoCommand = {
    readonly outingId: string;
    readonly outingMemoryId: string;
};

// R12: the memory forgets its photo first, then the file is deleted; a failed deletion leaves an unread file.
export class RemoveOutingMemoryPhotoUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingPhotoFileService: OutingPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RemoveOutingMemoryPhotoCommand,
    ): Promise<void> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const key = outing.removeMemoryPhoto(
            context.userId,
            command.outingMemoryId,
            this.dateTimeProvider.now(),
        );
        await this.outingRepository.save(outing);
        await this.outingPhotoFileService.discard(key);
        await this.eventPublishingService.publishAndClear([outing]);
    }
}
