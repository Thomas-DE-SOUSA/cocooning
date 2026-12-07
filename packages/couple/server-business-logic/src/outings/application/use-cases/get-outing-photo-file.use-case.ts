import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { OutingPhotoFileService } from '../../domain/services/outing-photo-file.service';
import type { OutingPreconditionService } from '../../domain/services/outing-precondition.service';
import {
    type OutingPhotoFileView,
    toOutingPhotoFileView,
} from '../mappers/outing-photo-file-view.mapper';

export type GetOutingPhotoFileCommand = {
    readonly outingId: string;
};

// R1: the bytes of the photo of a date the reader sees; a private date of the other answers not found.
export class GetOutingPhotoFileUseCase {
    constructor(
        private readonly outingPreconditionService: OutingPreconditionService,
        private readonly outingPhotoFileService: OutingPhotoFileService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetOutingPhotoFileCommand,
    ): Promise<OutingPhotoFileView> {
        const outing = await this.outingPreconditionService.loadVisibleOuting(
            context,
            command.outingId,
        );
        return toOutingPhotoFileView(
            await this.outingPhotoFileService.read(
                outing.coupleId,
                outing.photo,
            ),
        );
    }
}
