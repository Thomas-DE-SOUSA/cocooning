import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';

export type RemoveOutingPhotoCommand = {
    readonly outingId: string;
};

// R1, R3: the row forgets the photo first, then its file is deleted; a failed deletion leaves an unread file.
export class RemoveOutingPhotoUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingPhotoFileService: OutingPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RemoveOutingPhotoCommand,
    ): Promise<void> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const key = outing.removePhoto(
            context.userId,
            this.dateTimeProvider.now(),
        );
        await this.outingRepository.save(outing);
        await this.outingPhotoFileService.discard(key);
        await this.eventPublishingService.publishAndClear([outing]);
    }
}
