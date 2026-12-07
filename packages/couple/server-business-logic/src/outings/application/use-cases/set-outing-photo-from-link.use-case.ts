import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { OutingLinkReader } from '../../domain/ports/outing-link-reader';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import { OutingPhotoContent } from '../../domain/value-objects/outing-photo-content.vo';
import { type OutingView, toOutingView } from '../mappers/outing-view.mapper';

export type SetOutingPhotoFromLinkCommand = {
    readonly outingId: string;
    readonly imageUrl: string;
};

// R6, decision 0069: the image « Remplir » found is downloaded once the date is saved, and stored like a photo of the
// phone; the date no longer depends on the site. Only a date the partner sees makes the API read an address.
export class SetOutingPhotoFromLinkUseCase {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingLinkReader: OutingLinkReader,
        private readonly outingPhotoFileService: OutingPhotoFileService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetOutingPhotoFromLinkCommand,
    ): Promise<OutingView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        const bytes = await this.outingLinkReader.readImage(command.imageUrl);
        const content = OutingPhotoContent.create(bytes);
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
