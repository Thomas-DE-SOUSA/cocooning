import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishPhotoFileService } from '../../domain/services/wish-photo-file.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import {
    type WishPhotoFileView,
    toWishPhotoFileView,
} from '../mappers/wish-photo-file-view.mapper';

export type GetWishPhotoFileCommand = {
    readonly wishId: string;
};

// R1, R2: both partners see every card of the couple, so both read its photo; another couple gets not found.
export class GetWishPhotoFileUseCase {
    constructor(
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishPhotoFileService: WishPhotoFileService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetWishPhotoFileCommand,
    ): Promise<WishPhotoFileView> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        return toWishPhotoFileView(await this.wishPhotoFileService.read(wish));
    }
}
