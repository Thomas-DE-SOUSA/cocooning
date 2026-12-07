import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { OutingPhotoContent } from '../../domain/value-objects/outing-photo-content.vo';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

export type SetOutingMemoryPhotoCommand = {
    readonly outingId: string;
    readonly outingMemoryId: string;
    readonly content: Uint8Array;
};

// R12: whoever sees the date gives one of its memories a photo of the phone; the new file is stored before the row,
// the old one deleted after.
export class SetOutingMemoryPhotoUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingPhotoFileService: OutingPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetOutingMemoryPhotoCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const content = OutingPhotoContent.create(command.content);
        const { key, previousKey } = outing.replaceMemoryPhoto(
            context.userId,
            command.outingMemoryId,
            content.contentType,
            this.dateTimeProvider.now(),
        );
        await this.outingPhotoFileService.store(key, content);
        await this.outingRepository.save(outing);
        await this.outingPhotoFileService.discard(previousKey);
        await this.eventPublishingService.publishAndClear([outing]);
        return toOutingView(outing, context.userId);
    }
}
