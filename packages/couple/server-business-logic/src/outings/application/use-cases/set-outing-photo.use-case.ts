import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { OutingPhotoContent } from '../../domain/value-objects/outing-photo-content.vo';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

export type SetOutingPhotoCommand = {
    readonly outingId: string;
    readonly content: Uint8Array;
};

// R1, R3: whoever sees the date gives it a photo of the phone. The new file is stored before the row and the old one
// deleted after: a failure leaves an unread file, never a date whose photo has no bytes.
export class SetOutingPhotoUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingPhotoFileService: OutingPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetOutingPhotoCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const content = OutingPhotoContent.create(command.content);
        const { key, previousKey } = outing.replacePhoto(
            context.userId,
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
