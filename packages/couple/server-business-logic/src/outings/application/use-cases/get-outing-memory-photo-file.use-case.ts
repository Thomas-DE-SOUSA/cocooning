import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import {
    type OutingPhotoFileView,
    toOutingPhotoFileView,
} from '../mappers/outing-photo-file-view.mapper';

export type GetOutingMemoryPhotoFileCommand = {
    readonly outingId: string;
    readonly outingMemoryId: string;
};

// R1, R12: the photo of a memory follows the visibility of its date; a private date of the other answers not found.
export class GetOutingMemoryPhotoFileUseCase {
    constructor(
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingPhotoFileService: OutingPhotoFileService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetOutingMemoryPhotoFileCommand,
    ): Promise<OutingPhotoFileView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        return toOutingPhotoFileView(
            await this.outingPhotoFileService.read(
                outing.coupleId,
                outing.memoryPhoto(command.outingMemoryId),
            ),
        );
    }
}
